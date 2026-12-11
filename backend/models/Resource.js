const mongoose = require("mongoose");
module.exports = mongoose.model("Resource", new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 2000 },
  type: { type: String, enum: ["notes", "pdf", "tutorial", "article", "course"], default: "notes" },
  fileUrl: { type: String, default: "" },
  externalUrl: { type: String, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true }));
