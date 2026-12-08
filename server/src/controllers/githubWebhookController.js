import { createHmac, timingSafeEqual } from "node:crypto";
import { extractGitHubChanges } from "../services/githubDiffService.js";
import { runAimoReview } from "../services/aimoReviewService.js";

const MAX_EVENTS = 20;
const recentDeliveries = new Set();
const inFlightDeliveries = new Set();
const recentEvents = [];

export const hasGitHubWebhookSecret = () => Boolean(process.env.GITHUB_WEBHOOK_SECRET);

export const requireAimoAccess = (req, res, next) => {
  const allowedEmail = process.env.AIMO_ALLOWED_EMAIL?.trim().toLowerCase();
  if (!allowedEmail) {
    return res.status(503).json({ success: false, message: "AIMO_ALLOWED_EMAIL is not configured on the server." });
  }
  if (req.user?.email?.trim().toLowerCase() !== allowedEmail) {
    return res.status(403).json({ success: false, message: "You are not authorized to view AIMO review results." });
  }
  return next();
};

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
      beforeSha: null,
      receivedAt: new Date().toISOString(),
      reviewStatus: "queued_for_phase_2",
      extractionStatus: "pending",
      changedFiles: [],
      totalChangedFiles: 0,
    };
  }

  return {
    kind: "push",
    action: "push",
    repository,
    ref: payload.ref || null,
    headSha: payload.after || null,
    beforeSha: payload.before || null,
    receivedAt: new Date().toISOString(),
    reviewStatus: "queued_for_phase_2",
    extractionStatus: "pending",
    changedFiles: [],
    totalChangedFiles: 0,
  };
};

export const receiveGitHubWebhook = async (req, res) => {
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
  const configuredRepository = process.env.AIMO_GITHUB_REPOSITORY?.trim().toLowerCase();
  const deliveredRepository = payload.repository?.full_name?.trim().toLowerCase();
  if (configuredRepository && deliveredRepository !== configuredRepository) {
    return res.status(202).json({ success: true, accepted: false, message: "Event ignored because it is not from the configured AIMO repository." });
  }
  const isPullRequest =
    eventName === "pull_request" &&
    ["opened", "reopened", "synchronize"].includes(payload.action);
  const isPush = eventName === "push";

  if (!isPullRequest && !isPush) {
    return res.status(202).json({ success: true, accepted: false, message: "Event ignored; no review trigger is configured for it." });
  }

  if (deliveryId && (recentDeliveries.has(deliveryId) || inFlightDeliveries.has(deliveryId))) {
    return res.status(200).json({ success: true, duplicate: true, message: "Webhook delivery was already received." });
  }

  const event = deliveryId
    ? recentEvents.find((item) => item.deliveryId === deliveryId) || summarizeEvent(eventName, payload)
    : summarizeEvent(eventName, payload);
  event.deliveryId = deliveryId || null;
  event.extractionStatus = "processing";
  event.reviewStatus = "fetching_changes";
  delete event.error;
  if (!recentEvents.includes(event)) recentEvents.unshift(event);
  recentEvents.length = Math.min(recentEvents.length, MAX_EVENTS);
  if (deliveryId) inFlightDeliveries.add(deliveryId);

  void processGitHubEvent(event, deliveryId);

  return res.status(202).json({
    success: true,
    accepted: true,
    event: publicEvent(event),
    message: "GitHub event accepted. Changed files are being fetched in the background.",
  });
};

const processGitHubEvent = async (event, deliveryId) => {
  try {
    const extracted = await extractGitHubChanges(event);
    Object.assign(event, extracted, {
      extractionStatus: extracted.unavailableReason ? "unavailable" : "complete",
      reviewStatus: extracted.unavailableReason ? "needs_pull_request" : "ready_for_ai",
    });
    delete event.unavailableReason;

    const hasReviewablePatch = event.changedFiles.some((file) => file.patchAvailable && file.patch);
    if (extracted.unavailableReason) {
      event.analysisStatus = "unavailable";
      event.analysisMessage = extracted.unavailableReason;
    } else if (!hasReviewablePatch) {
      event.analysisStatus = "unavailable";
      event.analysisMessage = "GitHub did not provide patch text for any changed files.";
      event.reviewStatus = "no_reviewable_diff";
    } else if (!process.env.GEMINI_API_KEY) {
      event.analysisStatus = "unavailable";
      event.analysisMessage = "GEMINI_API_KEY is not configured on the server.";
      event.reviewStatus = "awaiting_ai_configuration";
    } else {
      event.analysisStatus = "processing";
      event.reviewStatus = "ai_reviewing";
      const report = await runAimoReview(event);
      event.aiReview = report;
      event.analysisStatus = report.status;
      event.analysisMessage = report.message;

      if (report.status === "complete" || report.status === "partial") {
        if (report.validation.status === "failed") {
          event.reviewStatus = "validation_failed";
        } else {
          event.reviewStatus = report.status === "complete" ? "review_complete" : "review_partial";
        }
      } else {
        event.reviewStatus = "review_failed";
      }
    }

    const analysisFinished = (["complete", "partial"].includes(event.analysisStatus) && reportValidationSucceeded(event)) ||
      Boolean(extracted.unavailableReason) || !hasReviewablePatch;
    if (deliveryId && analysisFinished) {
      recentDeliveries.add(deliveryId);
      if (recentDeliveries.size > MAX_EVENTS * 2) {
        recentDeliveries.delete(recentDeliveries.values().next().value);
      }
    }
  } catch (error) {
    if (event.extractionStatus === "complete") {
      event.analysisStatus = "failed";
      event.analysisMessage = error.message;
      event.reviewStatus = "review_failed";
    } else {
      event.extractionStatus = "failed";
      event.reviewStatus = "extraction_failed";
      event.error = error.message;
    }
  } finally {
    if (deliveryId) inFlightDeliveries.delete(deliveryId);
  }
};

const reportValidationSucceeded = (event) => event.aiReview?.validation?.status !== "failed";

const publicEvent = (event) => {
  const { deliveryId, changedFiles, ...details } = event;
  return {
    ...details,
    changedFiles: (changedFiles || []).map(({ patch, ...file }) => file),
  };
};

export const getGitHubWebhookStatus = (req, res) => {
  res.status(200).json({
    success: true,
    configured: hasGitHubWebhookSecret(),
    githubTokenConfigured: Boolean(process.env.GITHUB_TOKEN),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    repositoryConfigured: Boolean(process.env.AIMO_GITHUB_REPOSITORY),
    accessControlConfigured: Boolean(process.env.AIMO_ALLOWED_EMAIL),
    endpoint: "/api/github/webhook",
    supportedEvents: ["pull_request: opened, reopened, synchronize", "push"],
    recentEvents: recentEvents.map(publicEvent),
    persistence: "Recent events are held in memory and clear when the server restarts.",
  });
};
