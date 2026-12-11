const express = require("express");
const Project = require("../models/Project");
const { auth, approved } = require("../middleware/auth");
const router = express.Router();

router.get("/", auth, approved, async (req, res, next) => {
  try { res.json(await Project.find().populate("owner", "name branch profilePhoto").sort({ createdAt: -1 }).limit(100)); }
  catch (error) { next(error); }
});

router.post("/", auth, approved, async (req, res, next) => {
  try {
    const { title, description, githubUrl, liveUrl } = req.body;
    if (!title || !description) return res.status(400).json({ message: "Title and description are required" });
    const project = await Project.create({ owner: req.user._id, title, description, githubUrl, liveUrl });
    res.status(201).json(project);
  } catch (error) { next(error); }
});

router.delete("/:id", auth, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!project.owner.equals(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });
    await project.deleteOne();
    res.json({ message: "Project deleted" });
  } catch (error) { next(error); }
});

module.exports = router;
