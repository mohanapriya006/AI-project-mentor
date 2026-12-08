const API_ROOT = "https://api.github.com";
const MAX_INLINE_COMMENTS = 20;

const markdownEscape = (value = "") => String(value)
  .replace(/@/g, "@\u200b")
  .replace(/([\\`*_{}\[\]()#+\-.!|>])/g, "\\$1")
  .replace(/[\r\n]+/g, " ")
  .slice(0, 1800);

const repoPath = (fullName) => {
  const match = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(fullName || "");
  if (!match) throw new Error("The GitHub repository name is invalid.");
  return `${encodeURIComponent(match[1])}/${encodeURIComponent(match[2])}`;
};

const requestJson = async (url, { method = "GET", token, body, fetchImpl }) => {
  const response = await fetchImpl(url, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const hint = response.status === 401 || response.status === 403
      ? " Ensure GITHUB_TOKEN has Pull requests read and write permission for this repository."
      : response.status === 404
        ? " Confirm the repository and pull request are accessible to GITHUB_TOKEN."
        : response.status === 422
          ? " GitHub rejected one or more inline comment locations; retry after checking the PR diff."
          : "";
    throw new Error(`GitHub review request failed with HTTP ${response.status}.${hint}`);
  }

  return response.json();
};

const makeFindingText = (finding) => {
  const title = markdownEscape(finding.title);
  const evidence = markdownEscape(finding.evidence);
  const suggestion = markdownEscape(finding.suggestion);
  return `**[${finding.severity}] ${title}**\n\n${evidence}\n\n**Suggestion:** ${suggestion}\n\n_AIMO finding; please verify before changing code._`;
};

const makeReviewBody = (event, findings, marker, inlineCount) => {
  const counts = findings.reduce((result, finding) => {
    result[finding.severity] = (result[finding.severity] || 0) + 1;
    return result;
  }, {});
  const countSummary = Object.entries(counts).length
    ? Object.entries(counts).map(([severity, count]) => `${severity}: ${count}`).join(" · ")
    : "No validated findings";
  const list = findings.map((finding) => {
    const location = finding.file ? `\`${markdownEscape(finding.file)}${finding.line ? `:${finding.line}` : ""}\`` : "";
    return `- **${finding.severity}** ${markdownEscape(finding.title)} ${location}`.trim();
  }).join("\n");
  const omitted = findings.length - inlineCount;

  return [
    `## AIMO code review for PR #${event.number}`,
    "",
    `One focused AIMO review pass completed. ${countSummary}.`,
    "",
    list || "No actionable findings passed validation.",
    omitted > 0 ? `\n\n${omitted} finding(s) are listed in this summary without an inline comment because they did not have a supported line location or exceeded the inline-comment limit.` : "",
    "\n\nAIMO provides suggestions only. It does not approve, block, merge, or modify this pull request.",
    "",
    marker,
  ].join("\n").slice(0, 55_000);
};

export const publishGitHubReview = async (
  event,
  { token = process.env.GITHUB_TOKEN, fetchImpl = globalThis.fetch } = {},
) => {
  if (!token) throw new Error("GITHUB_TOKEN is not configured.");
  if (event.kind !== "pull_request" || !Number.isInteger(event.number)) {
    throw new Error("Only pull request events can be published as GitHub reviews.");
  }
  if (!event.headSha) throw new Error("The pull request head commit is missing.");

  const repository = repoPath(event.repository);
  const pullRequestPath = `${API_ROOT}/repos/${repository}/pulls/${event.number}`;
  const marker = `<!-- AIMO_REVIEW_EVENT:${event._id} -->`;
  const previousReviews = await requestJson(`${pullRequestPath}/reviews?per_page=100`, { token, fetchImpl });
  const priorReview = Array.isArray(previousReviews)
    ? previousReviews.find((review) => review.body?.includes(marker))
    : null;

  if (priorReview) {
    return {
      reviewId: String(priorReview.id),
      url: priorReview.html_url || event.url,
      alreadyPublished: true,
    };
  }

  const findings = event.aiReview?.findings || [];
  const inlineFindings = findings
    .filter((finding) => finding.file && Number.isInteger(finding.line) && finding.line > 0 && ["LEFT", "RIGHT"].includes(finding.side))
    .slice(0, MAX_INLINE_COMMENTS);
  const comments = inlineFindings.map((finding) => ({
    path: finding.file,
    line: finding.line,
    side: finding.side,
    body: makeFindingText(finding),
  }));
  const review = await requestJson(`${pullRequestPath}/reviews`, {
    method: "POST",
    token,
    fetchImpl,
    body: {
      commit_id: event.headSha,
      body: makeReviewBody(event, findings, marker, comments.length),
      event: "COMMENT",
      comments,
    },
  });

  return {
    reviewId: String(review.id),
    url: review.html_url || event.url,
    alreadyPublished: false,
  };
};
