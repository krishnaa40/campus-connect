const mongoose = require("mongoose");
module.exports = mongoose.model("Event", new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  type: { type: String, enum: ["festival", "workshop", "hackathon", "competition", "seminar", "webinar", "other"], default: "other" },
  location: { type: String, trim: true, maxlength: 160 },
  startAt: { type: Date, required: true },
  imageUrl: { type: String, default: "" },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true }));
