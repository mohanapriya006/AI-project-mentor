import AimoReviewEvent from "../models/AimoReviewEvent.js";

let testAdapter = null;

const defaultAdapter = {
  findByDeliveryId: (deliveryId) => AimoReviewEvent.findOne({ deliveryId }).lean(),
  findById: (id) => AimoReviewEvent.findById(id).lean(),
  claimForPublication: (id) => AimoReviewEvent.findOneAndUpdate(
    { _id: id, publishStatus: { $nin: ["published", "publishing", "not_applicable"] } },
    { $set: { publishStatus: "publishing", publicationMessage: null } },
    { new: true, runValidators: true },
  ).lean(),
  claimForAnalysis: (id) => AimoReviewEvent.findOneAndUpdate(
    {
      _id: id,
      extractionStatus: "complete",
      $or: [
        { analysisStatus: { $in: ["pending", "failed", "unavailable"] } },
        { analysisStatus: { $in: ["complete", "partial"] }, "aiReview.validation.status": "failed" },
      ],
    },
    { $set: { analysisStatus: "processing", analysisMessage: null, reviewStatus: "ai_reviewing" } },
    { new: true, runValidators: true },
  ).lean(),
  create: (event) => AimoReviewEvent.create(event),
  update: (id, event) => AimoReviewEvent.findByIdAndUpdate(id, { $set: event }, { new: true, runValidators: true }).lean(),
  listRecent: (limit) => AimoReviewEvent.find().sort({ receivedAt: -1 }).limit(limit).lean(),
};

export const setAimoEventStoreForTests = (adapter) => {
  testAdapter = adapter;
};

export const aimoEventStore = {
  findByDeliveryId: (...args) => (testAdapter || defaultAdapter).findByDeliveryId(...args),
  findById: (...args) => (testAdapter || defaultAdapter).findById(...args),
  claimForPublication: (...args) => (testAdapter || defaultAdapter).claimForPublication(...args),
  claimForAnalysis: (...args) => (testAdapter || defaultAdapter).claimForAnalysis(...args),
  create: (...args) => (testAdapter || defaultAdapter).create(...args),
  update: (...args) => (testAdapter || defaultAdapter).update(...args),
  listRecent: (...args) => (testAdapter || defaultAdapter).listRecent(...args),
};
