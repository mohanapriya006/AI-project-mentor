import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_EVENTS = 20;
const recentDeliveries = new Set();
const recentEvents = [];

export const hasGitHubWebhookSecret = () => Boolean(process.env.GITHUB_WEBHOOK_SECRET);

export const verifyGitHubSignature = (rawBody, signature, secret) => {
  if (!Buffer.isBuffer(rawBody) || !signature || !secret) return false;

  const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
};

const summarizeEvent = (eventName, payload) => {
  const repository = payload.repository?.full_name || "Unknown repository";

  if (eventName === "pull_request") {
    const pullRequest = payload.pull_request || {};
    return {
      kind: "pull_request",
      action: payload.action || "unknown",
      repository,
      number: pullRequest.number ?? payload.number ?? null,
      title: pullRequest.title || "Untitled pull request",
      url: pullRequest.html_url || null,
      headSha: pullRequest.head?.sha || null,
      receivedAt: new Date().toISOString(),
      reviewStatus: "queued_for_phase_2",
    };
  }

  return {
    kind: "push",
    action: "push",
    repository,
    ref: payload.ref || null,
    headSha: payload.after || null,
    receivedAt: new Date().toISOString(),
    reviewStatus: "queued_for_phase_2",
  };
};

export const receiveGitHubWebhook = (req, res) => {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) {
    return res.status(503).json({ success: false, message: "GitHub webhook is not configured on the server." });
  }

  if (!verifyGitHubSignature(req.body, req.get("x-hub-signature-256"), secret)) {
    return res.status(401).json({ success: false, message: "Invalid GitHub webhook signature." });
  }

  let payload;
  try {
    payload = JSON.parse(req.body.toString("utf8"));
  } catch {
    return res.status(400).json({ success: false, message: "Webhook body must contain valid JSON." });
  }

  const eventName = req.get("x-github-event");
  const deliveryId = req.get("x-github-delivery");
  const isPullRequest =
    eventName === "pull_request" &&
    ["opened", "reopened", "synchronize"].includes(payload.action);
  const isPush = eventName === "push";

  if (!isPullRequest && !isPush) {
    return res.status(202).json({ success: true, accepted: false, message: "Event ignored; no review trigger is configured for it." });
  }

  if (deliveryId && recentDeliveries.has(deliveryId)) {
    return res.status(200).json({ success: true, duplicate: true, message: "Webhook delivery was already received." });
  }

  const event = summarizeEvent(eventName, payload);
  recentEvents.unshift(event);
  recentEvents.length = Math.min(recentEvents.length, MAX_EVENTS);

  if (deliveryId) {
    recentDeliveries.add(deliveryId);
    if (recentDeliveries.size > MAX_EVENTS * 2) {
      recentDeliveries.delete(recentDeliveries.values().next().value);
    }
  }

  return res.status(202).json({
    success: true,
    accepted: true,
    event,
    message: "Webhook received. Automated code analysis will be added in Phase 2.",
  });
};

export const getGitHubWebhookStatus = (req, res) => {
  res.status(200).json({
    success: true,
    configured: hasGitHubWebhookSecret(),
    endpoint: "/api/github/webhook",
    supportedEvents: ["pull_request: opened, reopened, synchronize", "push"],
    recentEvents,
    persistence: "Recent events are held in memory and clear when the server restarts.",
  });
};
