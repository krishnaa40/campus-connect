const express = require("express");
const Notification = require("../models/Notification");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id }).populate("actor", "name profilePhoto").sort({ createdAt: -1 }).limit(50);
    res.json(notifications);
  } catch (error) { next(error); }
});

router.patch("/:id/read", auth, async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { read: true }, { new: true });
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.json(notification);
  } catch (error) { next(error); }
});

module.exports = router;
