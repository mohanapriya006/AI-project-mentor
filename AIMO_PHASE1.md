# AIMO Phase 1: GitHub webhook foundation

Phase 1 receives signed GitHub `push` and pull request (`opened`, `reopened`, `synchronize`) webhooks. It verifies GitHub's SHA-256 HMAC signature, rejects invalid or malformed deliveries, ignores unrelated events, prevents duplicate delivery processing during the current server session, and shows recent accepted events on the React dashboard. Review execution and GitHub comments are Phase 2 work.

Recent event summaries are intentionally held in server memory, so they reset when the API restarts. No MongoDB schema or collection changes are required.

## Configure a GitHub webhook

1. Set `GITHUB_WEBHOOK_SECRET` in the server environment. Use a long random secret and keep it out of source control.
2. Start the API and make it reachable by GitHub. For local development, expose the API port through a secure development tunnel.
3. In the GitHub repository, open **Settings → Webhooks → Add webhook**.
4. Set the **Payload URL** to `https://<public-api-host>/api/github/webhook`, choose **application/json**, and enter the same secret.
5. Subscribe to **Pull requests** and **Pushes**, then save the webhook.
6. Sign in to the app and open **AIMO GitHub Integration** from the dashboard to see configuration state and received deliveries.

The status page shows whether the server has a webhook secret. GitHub's webhook settings remain the source of truth for whether a repository is actually configured to send events.

## Run

Start the backend using the existing project setup (`npm run dev` from `server`, with the project's MongoDB and JWT environment variables configured), and start the React app (`npm run dev` from `client`). The webhook endpoint itself does not require a database connection; the app's normal server startup does.

Run webhook tests from `server` with `npm test`. Tests use Node's built-in test runner and do not call GitHub, Gemini, or MongoDB.
