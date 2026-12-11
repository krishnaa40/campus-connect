const express = require("express");
const Connection = require("../models/Connection");
const Notification = require("../models/Notification");
const { auth, approved } = require("../middleware/auth");

const router = express.Router();

router.post("/:userId", auth, approved, async (req, res, next) => {
  try {
    if (req.params.userId === req.user._id.toString()) return res.status(400).json({ message: "Cannot connect with yourself" });
    let connection = await Connection.findOne({ requester: req.user._id, receiver: req.params.userId });
    if (connection) {
      if (connection.status === "pending") return res.status(409).json({ message: "Request already sent" });
      if (connection.status === "rejected") connection.status = "pending";
      else return res.status(409).json({ message: "Already connected" });
      await connection.save();
    } else {
      connection = await Connection.create({ requester: req.user._id, receiver: req.params.userId });
    }
    await Notification.create({ recipient: req.params.userId, actor: req.user._id, type: "connection_request", referenceId: connection._id, message: `${req.user.name} sent you a connection request` });
    res.status(201).json(connection);
  } catch (error) { next(error); }
});

router.get("/", auth, approved, async (req, res, next) => {
  try {
    const connections = await Connection.find({
      $or: [{ requester: req.user._id }, { receiver: req.user._id }]
    }).populate("requester receiver", "name branch studyYear profilePhoto verificationStatus");
    res.json(connections);
  } catch (error) { next(error); }
});

router.patch("/:id", auth, approved, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["accepted", "rejected"].includes(status)) return res.status(400).json({ message: "Status must be accepted or rejected" });
    const connection = await Connection.findById(req.params.id);
    if (!connection) return res.status(404).json({ message: "Connection request not found" });
    if (!connection.receiver.equals(req.user._id)) return res.status(403).json({ message: "Only the receiver can respond" });
    connection.status = status;
    await connection.save();
    if (status === "accepted") {
      await Notification.create({ recipient: connection.requester, actor: req.user._id, type: "connection_accepted", referenceId: connection._id, message: `${req.user.name} accepted your connection request` });
    }
    res.json(connection);
  } catch (error) { next(error); }
});

module.exports = router;
