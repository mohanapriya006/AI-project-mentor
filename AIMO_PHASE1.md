# AIMO Phases 1–4: GitHub review pipeline

Phase 1 receives signed GitHub `push` and pull request (`opened`, `reopened`, `synchronize`) webhooks. It verifies GitHub's SHA-256 HMAC signature, rejects invalid or malformed deliveries, ignores unrelated events, and prevents duplicate delivery processing during the current server session.

Phase 2 fetches changed-file metadata and diffs from GitHub for supported pull request and push events. The webhook responds quickly and performs extraction in the background. Diff data is held in memory, capped at 50 files and 120,000 patch characters per event, and is not returned to the browser. The React page displays filenames and line counts.

Phase 3 runs four focused Gemini review agents in parallel: bug detection, security, performance, and code quality. Diff text is treated as untrusted input, AI context is capped at 18,000 characters per agent, and each agent returns at most 10 findings.

Phase 4 merges similar findings, checks that each reported file and line is present in the changed diff, and asks a validation agent to confirm each remaining finding. Findings are shown only after validation succeeds; if validation fails, candidates are withheld. The webhook can be restricted to one repository, and dashboard results are limited to one configured account email. GitHub comments are not posted yet. No MongoDB schema or collection changes are required.

Recent event summaries and extracted patches are held in server memory, so they reset when the API restarts.

## Configure a GitHub webhook

1. Set `GITHUB_WEBHOOK_SECRET` in the server environment. Use a long random secret and keep it out of source control.
2. For private repositories, set `GITHUB_TOKEN` in the server environment to a fine-grained GitHub token with read access to the target repository's contents and pull requests. Public repositories can be read without it, subject to GitHub's unauthenticated API rate limits.
3. Set `AIMO_GITHUB_REPOSITORY` to the target repository in `owner/name` format, such as `your-account/Genworx`.
4. Set `AIMO_ALLOWED_EMAIL` to the email address of the account that should be allowed to view AIMO results.
5. Start the API and make it reachable by GitHub. For local development, expose the API port through a secure development tunnel.
6. In the GitHub repository, open **Settings → Webhooks → Add webhook**.
7. Set the **Payload URL** to `https://<public-api-host>/api/github/webhook`, choose **application/json**, and enter the same secret.
8. Subscribe to **Pull requests** and **Pushes**, then save the webhook.
9. Set `GEMINI_API_KEY` in the server environment for Phase 3 review agents. Optionally set `GEMINI_AIMO_MODEL` to choose a model; otherwise the app uses `GEMINI_MODEL` or the existing default.
10. Sign in using the configured account and open **AIMO GitHub Integration** from the dashboard. Refresh the page after a delivery to see the extraction and review results.

The status page shows whether the server has a webhook secret. GitHub's webhook settings remain the source of truth for whether a repository is actually configured to send events.

## Run

Start the backend using the existing project setup (`npm run dev` from `server`, with the project's MongoDB and JWT environment variables configured), and start the React app (`npm run dev` from `client`). The webhook endpoint itself does not require a database connection; the app's normal server startup does.

Run webhook and review-service tests from `server` with `npm test`. Tests use Node's built-in test runner and mock GitHub and Gemini responses; they do not call the live services or MongoDB.
