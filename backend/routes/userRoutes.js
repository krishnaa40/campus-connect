const express = require("express");
const User = require("../models/User");
const { auth, approved } = require("../middleware/auth");

const router = express.Router();

router.get("/me", auth, async (req, res) => res.json(req.user));

router.patch("/me", auth, async (req, res, next) => {
  try {
    const allowed = ["name", "branch", "studyYear", "bio", "skills", "profilePhoto", "coverPhoto", "headline", "college", "course", "passingYear", "interests", "education", "experience", "certifications", "resumeUrl", "openToWork", "visibility"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.studyYear !== undefined) updates.studyYear = Number(updates.studyYear);
    if (updates.skills !== undefined) {
      updates.skills = Array.isArray(updates.skills) ? updates.skills : String(updates.skills).split(",").map(s => s.trim()).filter(Boolean);
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select("-passwordHash");
    res.json(user);
  } catch (error) { next(error); }
});

router.get("/", auth, approved, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 20));
    const q = String(req.query.q || "").trim();
    const filter = { _id: { $ne: req.user._id }, blocked: false, verificationStatus: "approved" };
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: new RegExp(safe, "i") }, { branch: new RegExp(safe, "i") }, { skills: new RegExp(safe, "i") }
      ];
    }
    const [users, total] = await Promise.all([
      User.find(filter).select("-passwordHash").sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(filter)
    ]);
    res.json({ users, page, total, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
});

router.get("/:id", auth, approved, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) { next(error); }
});

module.exports = router;
