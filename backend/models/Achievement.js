const mongoose = require("mongoose");
module.exports = mongoose.model("Achievement", new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 2000 },
  organization: { type: String, trim: true, maxlength: 160 },
  date: { type: Date },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true }));
