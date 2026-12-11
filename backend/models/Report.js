const mongoose = require("mongoose");

module.exports = mongoose.model("Report", new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  post: { type: mongoose.Schema.Types.ObjectId, ref: "Post" },
  reason: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: ["open", "reviewed"], default: "open" }
}, { timestamps: true }));
