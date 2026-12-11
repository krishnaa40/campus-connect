const express = require("express");
const User = require("../models/User");
const Post = require("../models/Post");
const Report = require("../models/Report");
const { auth, admin } = require("../middleware/auth");
const router = express.Router();
router.use(auth, admin);

router.get("/users", async (req, res, next) => {
  try { res.json(await User.find().select("-passwordHash").sort({ createdAt: -1 })); }
  catch (error) { next(error); }
});

router.patch("/users/:id/status", async (req, res, next) => {
  try {
    const { verificationStatus, blocked } = req.body;
    const updates = {};
    if (["pending", "approved", "rejected"].includes(verificationStatus)) updates.verificationStatus = verificationStatus;
    if (typeof blocked === "boolean") updates.blocked = blocked;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) { next(error); }
});

router.get("/reports", async (req, res, next) => {
  try { res.json(await Report.find().populate("reporter", "name email").populate("post").sort({ createdAt: -1 })); }
  catch (error) { next(error); }
});

router.patch("/posts/:id/moderate", async (req, res, next) => {
  try {
    const { hidden } = req.body;
    if (typeof hidden !== "boolean") return res.status(400).json({ message: "hidden must be boolean" });
    const post = await Post.findByIdAndUpdate(req.params.id, { hidden }, { new: true });
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (error) { next(error); }
});

module.exports = router;
