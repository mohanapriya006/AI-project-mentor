import mongoose from "mongoose";

const changedFileSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    status: { type: String, default: "modified" },
    additions: { type: Number, default: 0 },
    deletions: { type: Number, default: 0 },
    patchAvailable: { type: Boolean, default: false },
    patchTruncated: { type: Boolean, default: false },
  },
  { _id: false },
);

const aimoReviewEventSchema = new mongoose.Schema(
  {
    deliveryId: { type: String, unique: true, sparse: true, index: true },
    kind: { type: String, enum: ["push", "pull_request"], required: true },
    action: { type: String, required: true },
    repository: { type: String, required: true, index: true },
    number: { type: Number, default: null },
    title: { type: String, default: "" },
    url: { type: String, default: null },
    ref: { type: String, default: null },
    headSha: { type: String, default: null },
    beforeSha: { type: String, default: null },
    receivedAt: { type: Date, default: Date.now, index: true },
    reviewStatus: { type: String, default: "received" },
    extractionStatus: { type: String, default: "pending" },
    analysisStatus: { type: String, default: "pending" },
    analysisMessage: { type: String, default: null },
    error: { type: String, default: null },
    totalChangedFiles: { type: Number, default: 0 },
    filesTruncated: { type: Boolean, default: false },
    patchesTruncated: { type: Boolean, default: false },
    changedFiles: { type: [changedFileSchema], default: [] },
    aiReview: { type: mongoose.Schema.Types.Mixed, default: null },
    publishStatus: { type: String, default: "not_ready" },
    publicationMessage: { type: String, default: null },
    publicationUrl: { type: String, default: null },
    githubReviewId: { type: String, default: null },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const AimoReviewEvent = mongoose.model("AimoReviewEvent", aimoReviewEventSchema);

export default AimoReviewEvent;
