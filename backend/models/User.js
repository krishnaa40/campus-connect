const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  branch: { type: String, required: true, trim: true, maxlength: 80 },
  studyYear: { type: Number, required: true, min: 1, max: 8 },
  bio: { type: String, default: "", maxlength: 500 },
  skills: [{ type: String, trim: true, maxlength: 50 }],
  profilePhoto: { type: String, default: "" },
  coverPhoto: { type: String, default: "" },
  headline: { type: String, default: "", maxlength: 180 },
  college: { type: String, default: "", maxlength: 160 },
  course: { type: String, default: "", maxlength: 100 },
  passingYear: { type: Number, min: 1900, max: 2100 },
  interests: [{ type: String, trim: true, maxlength: 50 }],
  education: [{ institution: String, degree: String, startYear: Number, endYear: Number }],
  experience: [{ organization: String, role: String, startYear: Number, endYear: Number, current: Boolean }],
  certifications: [{ name: String, issuer: String, url: String }],
  resumeUrl: { type: String, default: "" },
  openToWork: { type: Boolean, default: false },
  visibility: { type: String, enum: ["campus", "private"], default: "campus" },
  role: { type: String, enum: ["student", "admin"], default: "student" },
  verificationStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  blocked: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
