const MAX_FILES_PER_REVIEW = 50;
const MAX_PATCH_CHARACTERS = 120_000;

const getRepositoryParts = (fullName) => {
  const match = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(fullName || "");
  if (!match) throw new Error("GitHub event did not contain a valid repository name.");
  return match.slice(1);
};

const requestGitHubJson = async (url, { fetchImpl, token }) => {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetchImpl(url, {
    headers,
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const suffix = response.status === 401 || response.status === 403
      ? " Check that GITHUB_TOKEN has read access to this repository."
      : response.status === 404
        ? " Confirm the repository and pull request are accessible to the token."
        : "";
    throw new Error(`GitHub API request failed with HTTP ${response.status}.${suffix}`);
  }

  return response.json();
};

const normalizeFiles = (apiFiles) => {
  const sourceFiles = Array.isArray(apiFiles) ? apiFiles : [];
  let remainingPatchCharacters = MAX_PATCH_CHARACTERS;
  const changedFiles = sourceFiles.slice(0, MAX_FILES_PER_REVIEW).map((file) => {
    const patch = typeof file.patch === "string" ? file.patch : null;
    let boundedPatch = patch;
    let patchWasTruncated = false;

    if (patch && patch.length > remainingPatchCharacters) {
      boundedPatch = patch.slice(0, Math.max(0, remainingPatchCharacters));
      patchWasTruncated = true;
    }
    if (boundedPatch) remainingPatchCharacters -= boundedPatch.length;

    return {
      filename: file.filename,
      status: file.status,
      additions: Number(file.additions) || 0,
      deletions: Number(file.deletions) || 0,
      patch: boundedPatch,
      patchAvailable: Boolean(patch),
      patchTruncated: patchWasTruncated,
    };
  });

  return {
    changedFiles,
    totalChangedFiles: sourceFiles.length,
    filesTruncated: sourceFiles.length > MAX_FILES_PER_REVIEW,
    patchesTruncated: changedFiles.some((file) => file.patchTruncated),
  };
};

export const extractGitHubChanges = async (
  event,
  { fetchImpl = globalThis.fetch, token = process.env.GITHUB_TOKEN } = {},
) => {
  const [owner, repo] = getRepositoryParts(event.repository);
  const repositoryPath = `${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  let endpoint;

  if (event.kind === "pull_request") {
    if (!Number.isInteger(event.number) || event.number < 1) {
      throw new Error("GitHub pull request number is missing or invalid.");
    }
    endpoint = `https://api.github.com/repos/${repositoryPath}/pulls/${event.number}/files?per_page=100`;
  } else if (event.kind === "push") {
    if (!event.beforeSha || !event.headSha || /^0+$/.test(event.beforeSha)) {
      return {
        changedFiles: [],
        totalChangedFiles: 0,
        filesTruncated: false,
        patchesTruncated: false,
        unavailableReason: "This push has no previous commit to compare. Open a pull request to review its changes.",
      };
    }
    endpoint = `https://api.github.com/repos/${repositoryPath}/compare/${encodeURIComponent(event.beforeSha)}...${encodeURIComponent(event.headSha)}`;
  } else {
    throw new Error("Unsupported GitHub event type for change extraction.");
  }

  const result = await requestGitHubJson(endpoint, { fetchImpl, token });
  const apiFiles = event.kind === "pull_request" ? result : result.files;
  if (!Array.isArray(apiFiles)) {
    throw new Error("GitHub returned an unexpected changed-files response.");
  }

  return normalizeFiles(apiFiles);
};
