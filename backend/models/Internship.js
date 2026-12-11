const mongoose = require("mongoose");

module.exports = mongoose.model("Internship", new mongoose.Schema({
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  company: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  location: { type: String, trim: true, maxlength: 160, default: "Remote" },
  applyUrl: { type: String, trim: true, maxlength: 500 },
  deadline: { type: Date }
}, { timestamps: true }));
