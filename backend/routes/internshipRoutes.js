const express = require("express");
const Internship = require("../models/Internship");
const { auth, approved } = require("../middleware/auth");
const router = express.Router();

router.get("/", auth, approved, async (req, res, next) => {
  try { res.json(await Internship.find().populate("postedBy", "name").sort({ createdAt: -1 }).limit(100)); }
  catch (error) { next(error); }
});

router.post("/", auth, approved, async (req, res, next) => {
  try {
    const { title, company, description, location, applyUrl, deadline } = req.body;
    if (!title || !company || !description) return res.status(400).json({ message: "Title, company and description are required" });
    const internship = await Internship.create({ postedBy: req.user._id, title, company, description, location, applyUrl, deadline: deadline || null });
    res.status(201).json(internship);
  } catch (error) { next(error); }
});

router.delete("/:id", auth, async (req, res, next) => {
  try {
    const item = await Internship.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Opportunity not found" });
    if (!item.postedBy.equals(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });
    await item.deleteOne();
    res.json({ message: "Opportunity deleted" });
  } catch (error) { next(error); }
});

module.exports = router;
