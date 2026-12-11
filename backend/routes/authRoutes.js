const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const User = require("../models/User");

const router = express.Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/register", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Database is unavailable. Configure MongoDB Atlas network access and restart the server." });
    }
    const { name, email, password, branch, studyYear } = req.body;
    if (!name || !email || !password || !branch || !studyYear) return res.status(400).json({ message: "All required fields are needed" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: "Enter a valid email address" });
    const domain = process.env.ALLOWED_COLLEGE_EMAIL_DOMAIN;
    if (domain && !normalizedEmail.endsWith(`@${domain.replace(/^@/, "").toLowerCase()}`)) {
      return res.status(400).json({ message: "Use the college email domain" });
    }
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "An account with this email already exists" });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash, branch: branch.trim(), studyYear: Number(studyYear), verificationStatus: "pending" });
    res.status(201).json({ message: "Account created. Pending admin approval.", user: { id: user._id, name: user.name, verificationStatus: user.verificationStatus } });
  } catch (error) { next(error); }
});

router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Database is unavailable. Configure MongoDB Atlas network access and restart the server." });
    }
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: "Invalid email or password" });
    if (user.blocked) return res.status(403).json({ message: "This account is blocked" });
    const token = signToken(user);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, verificationStatus: user.verificationStatus } });
  } catch (error) { next(error); }
});

module.exports = router;
