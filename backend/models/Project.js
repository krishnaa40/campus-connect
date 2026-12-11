const mongoose = require("mongoose");

module.exports = mongoose.model("Project", new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  githubUrl: { type: String, trim: true, maxlength: 500 },
  liveUrl: { type: String, trim: true, maxlength: 500 }
}, { timestamps: true }));
