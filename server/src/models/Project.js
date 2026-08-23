import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: [true, "Project title is required."],
      trim: true,
      maxlength: 120,
    },

    problemStatement: {
      type: String,
      required: [true, "Problem statement is required."],
      trim: true,
      maxlength: 3000,
    },

    objectives: {
      type: String,
      required: [true, "Objectives are required."],
      trim: true,
      maxlength: 3000,
    },

    techPreferences: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["draft", "active", "completed"],
      default: "draft",
    },

    // Future module data — each belongs to this exact project.
    techStackRecommendation: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    architecture: {
      nodes: { type: [mongoose.Schema.Types.Mixed], default: [] },
      edges: { type: [mongoose.Schema.Types.Mixed], default: [] },
    },

    databaseSchema: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    roadmap: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    chatMessages: [
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: 5000,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
],

testingDeployment: {
  type: mongoose.Schema.Types.Mixed,
  default: null,
},

vivaPreparation: {
  type: mongoose.Schema.Types.Mixed,
  default: null,
},

documentation: {
  type: mongoose.Schema.Types.Mixed,
  default: null,
},

  },
  
  {
    timestamps: true,
  },
);

const Project = mongoose.model("Project", projectSchema);

export default Project;