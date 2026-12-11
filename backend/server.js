require("dotenv").config();
const path = require("path");
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const User = require("./models/User");
const Message = require("./models/Message");
const Connection = require("./models/Connection");
const Notification = require("./models/Notification");

const app = express();
const server = http.createServer(app);
const allowedOrigin = process.env.FRONTEND_URL;
const corsOrigin = allowedOrigin ? allowedOrigin : true;
const io = new Server(server, {
  cors: { origin: corsOrigin, methods: ["GET", "POST"] }
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/posts", require("./routes/postRoutes"));
app.use("/api/connections", require("./routes/connectionRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/projects", require("./routes/projectRoutes"));
app.use("/api/internships", require("./routes/internshipRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/groups", require("./routes/communityRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/resources", require("./routes/resourceRoutes"));
app.use("/api/achievements", require("./routes/achievementRoutes"));

let databaseStatus = "disconnected";

app.get("/api/health", (req, res) => {
  const healthy = databaseStatus === "connected";
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    database: databaseStatus,
    message: healthy ? "CampusConnect is ready" : "Frontend is available, but MONGODB_URI must be configured"
  });
});

const frontendPath = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendPath));
app.use((req, res, next) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
  res.sendFile(path.join(frontendPath, "index.html"));
});

app.use((error, req, res, next) => {
  if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid resource ID" });
  if (error.code === 11000) return res.status(409).json({ message: "Duplicate record" });
  if (error instanceof multer.MulterError) return res.status(400).json({ message: error.message });
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || "Internal server error" });
});

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Authentication required"));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-passwordHash");
    if (!user || user.blocked || user.verificationStatus !== "approved") return next(new Error("Account unavailable"));
    socket.user = user;
    next();
  } catch (error) { next(new Error("Invalid token")); }
});

io.on("connection", socket => {
  socket.join(socket.user._id.toString());

  socket.on("message:send", async payload => {
    try {
      const receiverId = String(payload.receiverId || "");
      const text = String(payload.text || "").trim();
      if (!receiverId || !text) return socket.emit("message:error", { message: "Recipient and text are required" });
      const accepted = await Connection.findOne({
        status: "accepted",
        $or: [
          { requester: socket.user._id, receiver: receiverId },
          { requester: receiverId, receiver: socket.user._id }
        ]
      });
      if (!accepted) return socket.emit("message:error", { message: "Messaging requires an accepted connection" });
      const ids = [socket.user._id.toString(), receiverId].sort();
      const message = await Message.create({ sender: socket.user._id, receiver: receiverId, conversationId: ids.join(":"), text });
      await message.populate("sender", "name profilePhoto");
      await Notification.create({ recipient: receiverId, actor: socket.user._id, type: "message", referenceId: message._id, message: `${socket.user.name} sent you a message` });
      io.to(receiverId).to(socket.user._id.toString()).emit("message:new", message);
    } catch (error) {
      socket.emit("message:error", { message: "Could not send message" });
    }
  });
});

const PORT = process.env.PORT || 5000;

async function start() {
  server.listen(PORT, () => console.log(`CampusConnect API running on port ${PORT}`));
  if (process.env.MONGODB_URI) {
    connectDB()
      .then(() => { databaseStatus = "connected"; })
      .catch(error => {
        databaseStatus = "error";
        console.error("MongoDB connection failed:", error.message);
      });
  } else {
    databaseStatus = "configuration-required";
    console.warn("MONGODB_URI is not configured. Frontend will open, but database APIs require configuration.");
  }
}

if (require.main === module) start().catch(error => {
  console.error("Startup failed:", error.message);
  process.exit(1);
});

module.exports = { app, server, start };
