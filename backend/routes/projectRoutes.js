
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Project = require("../models/Project");
const Document = require("../models/Document");
const { protect } = require("../middleware/authMiddleware");

// All project routes require authentication
router.use(protect);

// CREATE project
router.post("/", async (req, res) => {
  try {
    const { name, description, status, owner, technologies } = req.body;

    if (!name || !description || !owner) {
      return res.status(400).json({
        message: "Name, description and owner are required.",
      });
    }

    const project = await Project.create({
      name,
      description,
      status,
      owner,
      technologies: Array.isArray(technologies) ? technologies : [],
      user: req.user._id,
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET all projects belonging to logged-in user
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET one project
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE project
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const { name, description, status, owner, technologies } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    if (owner !== undefined) updates.owner = owner;
    if (technologies !== undefined) {
      updates.technologies = Array.isArray(technologies) ? technologies : [];
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE project and its documents
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    await Document.deleteMany({
      project: project._id,
      user: req.user._id,
    });

    await project.deleteOne();

    res.json({
      message: "Project and associated documents deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
