import { createHmac, timingSafeEqual } from "node:crypto";
import { extractGitHubChanges } from "../services/githubDiffService.js";
import { runAimoReview } from "../services/aimoReviewService.js";
import { aimoEventStore } from "../services/aimoEventStore.js";
import { publishGitHubReview } from "../services/githubReviewPublisher.js";
import { GoogleGenAI } from "@google/genai";

const MAX_EVENTS = 20;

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

  return providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer);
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
      receivedAt: new Date(),
      reviewStatus: "received",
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
    receivedAt: new Date(),
    reviewStatus: "received",
    extractionStatus: "pending",
    changedFiles: [],
    totalChangedFiles: 0,
  };
};

const toStoredEvent = (event) => ({
  deliveryId: event.deliveryId || undefined,
  kind: event.kind,
  action: event.action,
  repository: event.repository,
  number: event.number ?? null,
  title: event.title || "",
  url: event.url || null,
  ref: event.ref || null,
  headSha: event.headSha || null,
  beforeSha: event.beforeSha || null,
  receivedAt: event.receivedAt || new Date(),
  reviewStatus: event.reviewStatus,
  extractionStatus: event.extractionStatus,
  analysisStatus: event.analysisStatus || "pending",
  analysisMessage: event.analysisMessage || null,
  error: event.error || null,
  totalChangedFiles: event.totalChangedFiles || 0,
  filesTruncated: Boolean(event.filesTruncated),
  patchesTruncated: Boolean(event.patchesTruncated),
  changedFiles: (event.changedFiles || []).map(({ filename, status, additions, deletions, patchAvailable, patchTruncated }) => ({
    filename,
    status,
    additions,
    deletions,
    patchAvailable,
    patchTruncated,
  })),
  aiReview: event.aiReview || null,
  publishStatus: event.publishStatus || "not_ready",
  publicationMessage: event.publicationMessage || null,
  publicationUrl: event.publicationUrl || null,
  githubReviewId: event.githubReviewId || null,
  publishedAt: event.publishedAt || null,
});

const publicEvent = (event) => {
  const { deliveryId, changedFiles, __v, ...details } = event;
  return { ...details, changedFiles: changedFiles || [] };
};

const isCompleted = (event) => {
  if (!event) return false;
  if (event.extractionStatus === "unavailable") return true;
  if (event.reviewStatus === "no_reviewable_diff") return true;
  return event.extractionStatus === "complete" && event.analysisStatus !== "processing";
};

const isCurrentlyProcessing = (event) => {
  if (!event || !(event.extractionStatus === "processing" || event.analysisStatus === "processing")) return false;
  const updated = new Date(event.updatedAt || event.receivedAt).getTime();
  return Date.now() - updated < 10 * 60 * 1000;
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

  const isPullRequest = eventName === "pull_request" && ["opened", "reopened", "synchronize"].includes(payload.action);
  const isPush = eventName === "push";
  if (!isPullRequest && !isPush) {
    return res.status(202).json({ success: true, accepted: false, message: "Event ignored; no review trigger is configured for it." });
  }

  try {
    const previous = deliveryId ? await aimoEventStore.findByDeliveryId(deliveryId) : null;
    if (isCompleted(previous) || isCurrentlyProcessing(previous)) {
      return res.status(200).json({ success: true, duplicate: true, message: "Webhook delivery is already stored or being processed." });
    }

    const event = {
      ...(previous || {}),
      ...summarizeEvent(eventName, payload),
      deliveryId: deliveryId || undefined,
      extractionStatus: "processing",
      reviewStatus: "fetching_changes",
      analysisStatus: "pending",
      analysisMessage: null,
      error: null,
      changedFiles: [],
      totalChangedFiles: 0,
      filesTruncated: false,
      patchesTruncated: false,
      aiReview: null,
      publishStatus: isPullRequest ? "not_ready" : "not_applicable",
      publicationMessage: null,
      publicationUrl: null,
      githubReviewId: null,
      publishedAt: null,
    };

    const record = previous
      ? await aimoEventStore.update(previous._id, toStoredEvent(event))
      : await aimoEventStore.create(toStoredEvent(event));
    if (!record) throw new Error("Could not save the AIMO event record.");

    const backgroundEvent = record.toObject ? record.toObject() : { ...event, ...record };
    void processGitHubEvent(backgroundEvent, record._id);

    return res.status(202).json({
      success: true,
      accepted: true,
      event: publicEvent(backgroundEvent),
      message: "GitHub event accepted and saved. Change extraction is running; AI review runs only when you request it.",
    });
  } catch (error) {
    if (error.code === 11000 && deliveryId) {
      return res.status(200).json({ success: true, duplicate: true, message: "Webhook delivery is already stored." });
    }
    console.error("Could not persist AIMO webhook event:", error.message);
    return res.status(503).json({
      success: false,
      accepted: false,
      message: "Could not save the GitHub event. Check the MongoDB connection and retry the delivery.",
    });
  }
};

const processGitHubEvent = async (event, recordId) => {
  try {
    const extracted = await extractGitHubChanges(event);
    Object.assign(event, extracted, {
      extractionStatus: extracted.unavailableReason ? "unavailable" : "complete",
      reviewStatus: extracted.unavailableReason ? "needs_pull_request" : "ready_for_ai",
    });
    delete event.unavailableReason;

    if (extracted.unavailableReason) {
      event.analysisStatus = "unavailable";
      event.analysisMessage = extracted.unavailableReason;
    } else {
      event.analysisStatus = "pending";
      event.analysisMessage = null;
      event.reviewStatus = "ready_for_ai";
    }

    await aimoEventStore.update(recordId, toStoredEvent(event));

  } catch (error) {
    event.extractionStatus = "failed";
    event.reviewStatus = "extraction_failed";
    event.error = error.message;
    try {
      await aimoEventStore.update(recordId, toStoredEvent(event));
    } catch (persistError) {
      console.error("Could not persist AIMO processing error:", persistError.message);
    }
  }
};

export const reviewAimoEvent = async (req, res) => {
  let event;
  try {
    event = await aimoEventStore.findById(req.params.eventId);
    if (!event) return res.status(404).json({ success: false, message: "AIMO event was not found." });
    if (event.extractionStatus !== "complete") {
      return res.status(409).json({ success: false, message: "Wait until GitHub finishes extracting the change before reviewing it." });
    }
    if (["complete", "partial"].includes(event.analysisStatus) && ["complete", "not_needed"].includes(event.aiReview?.validation?.status)) {
      return res.status(200).json({ success: true, event: publicEvent(event), alreadyReviewed: true });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ success: false, message: "GEMINI_API_KEY is not configured on the server." });
    }
    const claimed = await aimoEventStore.claimForAnalysis(event._id);
    if (!claimed) return res.status(409).json({ success: false, message: "This event is already being reviewed or is not ready to review." });

    event = { ...event, ...claimed };
    const extracted = await extractGitHubChanges(event);
    if (extracted.unavailableReason) throw new Error(extracted.unavailableReason);
    event.changedFiles = extracted.changedFiles;
    const report = await runAimoReview(event);
    event.aiReview = report;
    event.analysisStatus = report.status;
    event.analysisMessage = report.message;

    if (["complete", "partial"].includes(report.status)) {
      event.reviewStatus = report.validation.status === "failed"
        ? "validation_failed"
        : report.status === "complete" ? "review_complete" : "review_partial";
      event.publishStatus = event.kind === "pull_request" && report.validation.status !== "failed" ? "ready" : "not_applicable";
    } else {
      event.reviewStatus = "review_failed";
      event.publishStatus = event.kind === "pull_request" ? "not_ready" : "not_applicable";
    }

    await aimoEventStore.update(event._id, toStoredEvent(event));
    const updated = await aimoEventStore.findById(event._id);
    if (process.env.AIMO_PUBLISH_REVIEWS?.toLowerCase() === "true" && event.publishStatus === "ready") {
      try {
        await performAimoPublication(event._id, event);
      } catch (error) {
        console.error("Automatic AIMO GitHub review publishing failed:", error.message);
      }
    }
    return res.status(200).json({ success: true, event: publicEvent(updated) });
  } catch (error) {
    if (event?._id) {
      event.analysisStatus = "failed";
      event.analysisMessage = error.message || "AIMO review failed.";
      event.reviewStatus = "review_failed";
      try { await aimoEventStore.update(event._id, toStoredEvent(event)); } catch { /* preserve the original review error */ }
    }
    return res.status(502).json({ success: false, message: error.message || "AIMO review failed." });
  }
};

const canPublishReview = (event) => event?.kind === "pull_request" &&
  ["complete", "partial"].includes(event.analysisStatus) &&
  ["complete", "not_needed"].includes(event.aiReview?.validation?.status);

const performAimoPublication = async (recordId, event) => {
  const claimed = await aimoEventStore.claimForPublication(recordId);
  if (!claimed) throw new Error("This review is already published or another publish request is in progress.");

  event.publishStatus = "publishing";
  event.publicationMessage = null;
  try {
    const result = await publishGitHubReview(event);
    event.publishStatus = "published";
    event.githubReviewId = result.reviewId;
    event.publicationUrl = result.url;
    event.publishedAt = new Date();
    event.publicationMessage = result.alreadyPublished ? "AIMO review already existed on this pull request." : null;
    await aimoEventStore.update(recordId, toStoredEvent(event));
    return result;
  } catch (error) {
    event.publishStatus = "failed";
    event.publicationMessage = error.message;
    await aimoEventStore.update(recordId, toStoredEvent(event));
    throw error;
  }
};

export const getGitHubWebhookStatus = async (req, res) => {
  try {
    const recentEvents = await aimoEventStore.listRecent(MAX_EVENTS);
    return res.status(200).json({
      success: true,
      configured: hasGitHubWebhookSecret(),
      githubTokenConfigured: Boolean(process.env.GITHUB_TOKEN),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      publicationEnabled: process.env.AIMO_PUBLISH_REVIEWS?.toLowerCase() === "true",
      repositoryConfigured: Boolean(process.env.AIMO_GITHUB_REPOSITORY),
      accessControlConfigured: Boolean(process.env.AIMO_ALLOWED_EMAIL),
      endpoint: "/api/github/webhook",
      supportedEvents: ["pull_request: opened, reopened, synchronize", "push"],
      recentEvents: recentEvents.map(publicEvent),
      persistence: "Recent events and findings are stored in MongoDB and survive server restarts.",
    });
  } catch (error) {
    console.error("Could not load AIMO event history:", error.message);
    return res.status(503).json({ success: false, message: "Could not load AIMO event history from MongoDB." });
  }
};

export const testGeminiConnection = async (_req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ success: false, message: "GEMINI_API_KEY is not configured on the server." });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  try {
    const ai = new GoogleGenAI({ apiKey });
    await ai.models.generateContent({
      model,
      contents: "Reply with OK.",
      config: { maxOutputTokens: 8, temperature: 0 },
    });
    return res.status(200).json({ success: true, model, message: "Gemini API request succeeded from this backend." });
  } catch (error) {
    let message = error.body || error.error || error.message || "Gemini API request failed.";
    if (typeof message !== "string") message = JSON.stringify(message);
    return res.status(502).json({
      success: false,
      model,
      providerStatus: error.statusCode || error.status || null,
      message: String(message).slice(0, 1500),
    });
  }
};

export const publishAimoReview = async (req, res) => {
  try {
    const event = await aimoEventStore.findById(req.params.eventId);
    if (!event) return res.status(404).json({ success: false, message: "AIMO event was not found." });
    if (event.kind !== "pull_request") {
      return res.status(400).json({ success: false, message: "Only pull request reviews can be published to GitHub." });
    }
    if (!canPublishReview(event)) {
      return res.status(409).json({ success: false, message: "A validated review is required before publishing." });
    }
    if (!process.env.GITHUB_TOKEN) {
      return res.status(503).json({ success: false, message: "Set GITHUB_TOKEN with Pull requests read and write permission to publish reviews." });
    }
    if (event.publishStatus === "published") {
      return res.status(200).json({ success: true, event: publicEvent(event), alreadyPublished: true });
    }

    const result = await performAimoPublication(event._id, event);
    const updatedEvent = await aimoEventStore.findById(event._id);
    return res.status(200).json({ success: true, event: publicEvent(updatedEvent), publication: result });
  } catch (error) {
    if (error.message?.includes("already published") || error.message?.includes("in progress")) {
      return res.status(409).json({ success: false, message: error.message });
    }
    console.error("AIMO GitHub review publishing failed:", error.message);
    return res.status(502).json({ success: false, message: error.message || "Could not publish the GitHub review." });
  }
};
