import Project from "../models/Project.js";

export const createProject = async (req, res) => {
  try {
    const { title, problemStatement, objectives, techPreferences } = req.body;

    if (!title || !problemStatement || !objectives) {
      return res.status(400).json({
        success: false,
        message: "Title, problem statement, and objectives are required.",
      });
    }

    const project = await Project.create({
      owner: req.user._id,
      title,
      problemStatement,
      objectives,
      techPreferences,
    });

    res.status(201).json({
      success: true,
      project,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Could not create the project.",
    });
  }
};

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id })
      .sort({ updatedAt: -1 })
      .select("title status createdAt updatedAt");

    res.status(200).json({
      success: true,
      projects,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Could not load projects.",
    });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "Invalid project ID.",
    });
  }
};

export const updateProject = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "problemStatement",
      "objectives",
      "techPreferences",
      "status",
    ];

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedFields.includes(key)),
    );

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.projectId,
        owner: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "Could not update the project.",
    });
  }
};