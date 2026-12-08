# AIMO Phases 1–5: GitHub review pipeline

Phase 1 receives signed GitHub `push` and pull request (`opened`, `reopened`, `synchronize`) webhooks. It verifies GitHub's SHA-256 HMAC signature, rejects invalid or malformed deliveries, ignores unrelated events, and uses the persisted delivery ID to prevent duplicate processing.

Phase 2 fetches changed-file metadata and diffs from GitHub for supported pull request and push events. The webhook persists the event then responds quickly while extraction runs in the background. Diff data is held in memory, capped at 50 files and 120,000 patch characters per event, and is not returned to the browser. The React page displays filenames and line counts.

Phase 3 extracts and stores GitHub changes without calling Gemini. The dashboard owner starts an AI review manually when needed. AIMO makes one focused Gemini review request for high-confidence security issues and functional bugs, limited to two findings and an 8,000-character diff context. It makes one additional request only when there are candidate findings to verify. Automatic SDK retries are disabled, and AIMO uses `GEMINI_MODEL`, shared with the rest of the project.

Phase 4 checks that each reported file and line is present in the changed diff, then asks one validation pass to confirm candidate findings. Findings are shown only after validation succeeds; if validation fails, candidates are withheld. The webhook can be restricted to one repository, and dashboard results are limited to one configured account email.

Phase 5 lets the configured dashboard owner publish a completed, validated pull request review to GitHub. A review contains a summary and inline comments for findings with a supported changed line. It uses the GitHub `COMMENT` review event and never approves, requests changes, merges, or modifies code. Manual publishing is the default; setting `AIMO_PUBLISH_REVIEWS=true` enables automatic publication for future validated pull request events. Publishing requires a `GITHUB_TOKEN` with Pull requests read and write access.

Webhook event records, changed-file metadata, processing status, and review findings are saved in the existing MongoDB database in a separate `AimoReviewEvent` collection. The existing User and Project collections are unchanged. Raw source patches are used in memory for analysis and are not saved, while event history remains available after backend restarts.

## Configure a GitHub webhook

1. Set `GITHUB_WEBHOOK_SECRET` in the server environment. Use a long random secret and keep it out of source control.
2. Set `GITHUB_TOKEN` in the server environment to a fine-grained GitHub token with Contents read permission and Pull requests read and write permission for the target repository. This token is used for fetching diffs and publishing reviews.
3. Set `AIMO_GITHUB_REPOSITORY` to the target repository in `owner/name` format, such as `your-account/Genworx`.
4. Set `AIMO_ALLOWED_EMAIL` to the email address of the account that should be allowed to view AIMO results.
5. Start the API and make it reachable by GitHub. For local development, expose the API port through a secure development tunnel.
6. In the GitHub repository, open **Settings → Webhooks → Add webhook**.
7. Set the **Payload URL** to `https://<public-api-host>/api/github/webhook`, choose **application/json**, and enter the same secret.
8. Subscribe to **Pull requests** and **Pushes**, then save the webhook.
9. Set `GEMINI_API_KEY` in the server environment. AIMO uses the existing `GEMINI_MODEL`; set it to a model available to your Gemini API project.
10. Sign in using the configured account and open **AIMO GitHub Integration** from the dashboard. Refresh after a webhook delivery to see extracted changes, then click **Run AI review** only when you want to spend Gemini requests.
11. Use **Publish review to GitHub** on a completed pull request to post it manually. Leave `AIMO_PUBLISH_REVIEWS` unset or set it to `false` to keep manual publishing; set it to `true` only if reviews should post automatically on future PR events.

The status page shows whether the server has a webhook secret. GitHub's webhook settings remain the source of truth for whether a repository is actually configured to send events.

## Run

Start the backend using the existing project setup (`npm run dev` from `server`, with the project's MongoDB and JWT environment variables configured), and start the React app (`npm run dev` from `client`). AIMO must connect to the existing MongoDB database to persist each webhook event before acknowledging it.

Run webhook and review-service tests from `server` with `npm test`. Tests use Node's built-in test runner and mock the event store, GitHub API, and Gemini responses; they do not call the live services or MongoDB.
