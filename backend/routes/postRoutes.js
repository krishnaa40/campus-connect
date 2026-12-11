const express = require("express");
const multer = require("multer");
const path = require("path");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Notification = require("../models/Notification");
const Report = require("../models/Report");
const { auth, approved } = require("../middleware/auth");

const router = express.Router();
const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "uploads"),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype) ? cb(null, true) : cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed"))
});

router.get("/", auth, approved, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 20));
    const [posts, total] = await Promise.all([
      Post.find({ hidden: false }).populate("author", "name branch studyYear profilePhoto").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Post.countDocuments({ hidden: false })
    ]);
    const comments = await Comment.find({ post: { $in: posts.map(p => p._id) } }).populate("author", "name profilePhoto").sort({ createdAt: 1 });
    res.json({ posts, comments, page, total, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
});

router.post("/", auth, approved, upload.single("image"), async (req, res, next) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text && !req.file) return res.status(400).json({ message: "Write something or choose an image" });
    const post = await Post.create({ author: req.user._id, text, imageUrl: req.file ? `/uploads/${req.file.filename}` : "" });
    await post.populate("author", "name branch studyYear profilePhoto");
    res.status(201).json(post);
  } catch (error) { next(error); }
});

router.post("/:id/like", auth, approved, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.hidden) return res.status(404).json({ message: "Post not found" });
    const uid = req.user._id;
    const liked = post.likes.some(id => id.equals(uid));
    if (liked) post.likes.pull(uid);
    else post.likes.push(uid);
    await post.save();
    if (!liked && !post.author.equals(uid)) {
      await Notification.create({ recipient: post.author, actor: uid, type: "like", referenceId: post._id, message: `${req.user.name} liked your post` });
    }
    res.json({ liked: !liked, likeCount: post.likes.length });
  } catch (error) { next(error); }
});

router.post("/:id/comments", auth, approved, async (req, res, next) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Comment cannot be empty" });
    const post = await Post.findById(req.params.id);
    if (!post || post.hidden) return res.status(404).json({ message: "Post not found" });
    const comment = await Comment.create({ post: post._id, author: req.user._id, text });
    await comment.populate("author", "name profilePhoto");
    if (!post.author.equals(req.user._id)) {
      await Notification.create({ recipient: post.author, actor: req.user._id, type: "comment", referenceId: post._id, message: `${req.user.name} commented on your post` });
    }
    res.status(201).json(comment);
  } catch (error) { next(error); }
});

router.delete("/:id", auth, approved, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!post.author.equals(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    res.json({ message: "Post deleted" });
  } catch (error) { next(error); }
});

router.post("/:id/report", auth, approved, async (req, res, next) => {
  try {
    const reason = String(req.body.reason || "").trim();
    if (!reason) return res.status(400).json({ message: "A reason is required" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    await Report.create({ reporter: req.user._id, post: post._id, reason });
    post.reportCount += 1;
    await post.save();
    res.status(201).json({ message: "Report submitted" });
  } catch (error) { next(error); }
});

module.exports = router;
