const express = require("express");
const Message = require("../models/Message");
const Connection = require("../models/Connection");
const { auth, approved } = require("../middleware/auth");
const router = express.Router();

router.get("/:userId", auth, approved, async (req, res, next) => {
  try {
    const accepted = await Connection.findOne({
      status: "accepted",
      $or: [
        { requester: req.user._id, receiver: req.params.userId },
        { requester: req.params.userId, receiver: req.user._id }
      ]
    });
    if (!accepted) return res.status(403).json({ message: "Messaging requires an accepted connection" });
    const ids = [req.user._id.toString(), req.params.userId].sort();
    const conversationId = ids.join(":");
    const messages = await Message.find({ conversationId }).populate("sender", "name profilePhoto").sort({ createdAt: 1 }).limit(200);
    await Message.updateMany({ conversationId, receiver: req.user._id, readAt: null }, { readAt: new Date() });
    res.json(messages);
  } catch (error) { next(error); }
});

module.exports = router;
