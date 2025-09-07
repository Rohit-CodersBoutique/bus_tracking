require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const cors = require("cors");
const morgan = require("morgan");
const { Server } = require("socket.io");

// Import DB connection
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const driverRoutes = require("./routes/driverRoutes");
const busRoutes = require("./routes/busRoutes");
const reportRoutes = require("./routes/reportRoutes");

// Import WebSocket handler
const wsHandler = require("./sockets/wsHandler");

// App setup
const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/driver", driverRoutes);
app.use("/api/bus", busRoutes);
app.use("/api/report", reportRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({ message: "Bus Tracking API is running 🚍" });
});

// ✅ Connect DB
connectDB();

// Socket.IO setup
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});
wsHandler(io);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
