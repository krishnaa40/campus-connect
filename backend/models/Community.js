const mongoose = require("mongoose");
module.exports = mongoose.model("Community", new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  department: { type: String, trim: true, maxlength: 100 },
  privacy: { type: String, enum: ["public", "private"], default: "public" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true }));
