require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");

async function makeAdmin() {
  const email = process.argv[2];
  if (!email) throw new Error("Usage: node scripts/make-admin.js email@example.com");
  await connectDB();
  const user = await User.findOneAndUpdate({ email: email.toLowerCase().trim() }, { role: "admin", verificationStatus: "approved" }, { new: true });
  if (!user) throw new Error("User not found");
  console.log(`Admin approved: ${user.email}`);
  process.exit(0);
}

makeAdmin().catch(error => { console.error(error.message); process.exit(1); });
