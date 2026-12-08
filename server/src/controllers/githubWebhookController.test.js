import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getGitHubWebhookStatus,
  receiveGitHubWebhook,
  verifyGitHubSignature,
} from "./githubWebhookController.js";
import { protect } from "../middleware/authMiddleware.js";

process.env.GITHUB_WEBHOOK_SECRET = "test-webhook-secret";

const buildRequest = ({ event = "push", delivery = "delivery-1", payload, secret = process.env.GITHUB_WEBHOOK_SECRET }) => {
  const body = Buffer.from(typeof payload === "string" ? payload : JSON.stringify(payload));
  const signature = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
  const headers = {
    "x-hub-signature-256": signature,
    "x-github-event": event,
    "x-github-delivery": delivery,
  };

  return {
    body,
    get: (name) => headers[name.toLowerCase()],
  };
};

const buildResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("verifies signatures against the exact raw request bytes", () => {
  const raw = Buffer.from('{"action":"opened"}');
  const signature = `sha256=${createHmac("sha256", process.env.GITHUB_WEBHOOK_SECRET).update(raw).digest("hex")}`;

  assert.equal(verifyGitHubSignature(raw, signature, process.env.GITHUB_WEBHOOK_SECRET), true);
  assert.equal(verifyGitHubSignature(raw, "sha256=bad", process.env.GITHUB_WEBHOOK_SECRET), false);
  assert.equal(verifyGitHubSignature(raw, signature, ""), false);
});

test("rejects requests with an invalid GitHub signature", () => {
  const req = buildRequest({ event: "push", payload: { repository: { full_name: "student/demo" } }, secret: "other-secret" });
  const res = buildResponse();

  receiveGitHubWebhook(req, res);

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test("accepts and summarizes a signed pull request event", () => {
  const req = buildRequest({
    event: "pull_request",
    delivery: "pr-delivery-unit-test",
    payload: {
      action: "opened",
      repository: { full_name: "student/demo" },
      pull_request: { number: 7, title: "Add profile page", html_url: "https://github.com/student/demo/pull/7", head: { sha: "abc123" } },
    },
  });
  const res = buildResponse();

  receiveGitHubWebhook(req, res);

  assert.equal(res.statusCode, 202);
  assert.equal(res.body.accepted, true);
  assert.equal(res.body.event.repository, "student/demo");
  assert.equal(res.body.event.number, 7);
  assert.equal(res.body.event.reviewStatus, "queued_for_phase_2");
});

test("does not process a duplicate delivery twice", () => {
  const createReq = () => buildRequest({
    event: "push",
    delivery: "duplicate-unit-test",
    payload: { repository: { full_name: "student/demo" }, ref: "refs/heads/main", after: "def456" },
  });
  const first = buildResponse();
  const second = buildResponse();

  receiveGitHubWebhook(createReq(), first);
  receiveGitHubWebhook(createReq(), second);

  assert.equal(first.statusCode, 202);
  assert.equal(second.statusCode, 200);
  assert.equal(second.body.duplicate, true);
});

test("ignores unsupported pull request actions", () => {
  const req = buildRequest({
    event: "pull_request",
    delivery: "closed-pr-unit-test",
    payload: { action: "closed", repository: { full_name: "student/demo" }, pull_request: { number: 8 } },
  });
  const res = buildResponse();

  receiveGitHubWebhook(req, res);

  assert.equal(res.statusCode, 202);
  assert.equal(res.body.accepted, false);
});

test("rejects signed but malformed JSON", () => {
  const req = buildRequest({ event: "push", delivery: "bad-json-unit-test", payload: "{not-json" });
  const res = buildResponse();

  receiveGitHubWebhook(req, res);

  assert.equal(res.statusCode, 400);
});

test("reports webhook configuration without exposing the secret", () => {
  const res = buildResponse();

  getGitHubWebhookStatus({}, res);

  assert.equal(res.body.configured, true);
  assert.equal(JSON.stringify(res.body).includes(process.env.GITHUB_WEBHOOK_SECRET), false);
});

test("rejects protected status requests that have no bearer token", async () => {
  const res = buildResponse();
  let nextCalled = false;

  await protect({ headers: {} }, res, () => { nextCalled = true; });

  assert.equal(res.statusCode, 401);
  assert.equal(nextCalled, false);
});
