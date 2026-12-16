
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Document = require("../models/Document");
const Project = require("../models/Project");
const { protect } = require("../middleware/authMiddleware");

// All document routes require authentication
router.use(protect);

// CREATE document
router.post("/", async (req, res) => {
  try {
    const { title, category, content, project, createdBy } = req.body;

    if (!title || !content || !project) {
      return res.status(400).json({
        message: "Title, content and project are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const projectExists = await Project.findOne({
      _id: project,
      user: req.user._id,
    });

    if (!projectExists) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    const document = await Document.create({
      title,
      category,
      content,
      project,
      createdBy: createdBy || req.user.name,
      user: req.user._id,
    });

    res.status(201).json(document);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET all documents belonging to logged-in user
router.get("/", async (req, res) => {
  try {
    const documents = await Document.find({
      user: req.user._id,
    })
      .populate("project", "name")
      .sort({ createdAt: -1 });

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET documents for one project
router.get("/project/:projectId", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.projectId)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const projectExists = await Project.findOne({
      _id: req.params.projectId,
      user: req.user._id,
    });

    if (!projectExists) {
      return res.status(404).json({ message: "Project not found." });
    }

    const documents = await Document.find({
      project: req.params.projectId,
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE document
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid document ID." });
    }

    const { title, category, content, project, createdBy } = req.body;
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (category !== undefined) updates.category = category;
    if (content !== undefined) updates.content = content;
    if (createdBy !== undefined) updates.createdBy = createdBy;

    if (project !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(project)) {
        return res.status(400).json({ message: "Invalid project ID." });
      }

      const projectExists = await Project.findOne({
        _id: project,
        user: req.user._id,
      });

      if (!projectExists) {
        return res.status(404).json({ message: "Project not found." });
      }

      updates.project = project;
    }

    const document = await Document.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!document) {
      return res.status(404).json({ message: "Document not found." });
    }

    res.json(document);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE document
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid document ID." });
    }

    const document = await Document.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!document) {
      return res.status(404).json({ message: "Document not found." });
    }

    res.json({ message: "Document deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
