// server.js
// Bootstraps Express HTTP API + Socket.IO namespaces (public/driver)

require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { Server: SocketIOServer } = require("socket.io");

const { connectDB } = require("./config/db");
const logger = require("./config/logger");

const apiRouter = require("./routes"); // requires routes/index.js
const notFound = require("./middlewares/notFound");
const authRoutes = require("./routes/auth");
const errorHandler = require("./middlewares/errorHandler");
const sosRoutes = require("./routes/sosRoutes");

// Socket namespaces (optional files, guarded below)
let registerPublicNamespace = null;
let registerDriverNamespace = null;
try {
  ({ registerPublicNamespace } = require("./sockets/wsHandler"));
} catch {}
try {
  ({ registerDriverNamespace } = require("./sockets/driverSocket"));
} catch {}

/* ----------------------------- ENV & Defaults ----------------------------- */
const NODE_ENV = process.env.NODE_ENV || "development";
const PORT = Number(process.env.PORT || 8080);

// FRONTEND_ORIGIN can be a single origin or comma-separated list
// e.g. "http://localhost:5173,https://yourdomain.com" or "*" for all
const FRONTEND_ORIGIN = (process.env.FRONTEND_ORIGIN || "*")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// CORS config for Express & Socket.IO
const allowAll = FRONTEND_ORIGIN.length === 1 && FRONTEND_ORIGIN[0] === "*";
const CORS_OPTIONS = allowAll
  ? { origin: true, credentials: true }
  : { origin: FRONTEND_ORIGIN, credentials: true };

/* --------------------------------- App ----------------------------------- */
const app = express();
app.set("trust proxy", 1);

// Security & basics
app.use(helmet());
app.use(cors(CORS_OPTIONS));
app.use(express.json({ limit: "1mb" }));

// Rate limiting (tune as needed)
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later." },
  })
);

// HTTP request logging
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));

// Health checks
app.get("/", (_req, res) => {
  res.json({ ok: true, name: "bus-tracking-backend", env: NODE_ENV });
});
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});
app.use("/api/auth", authRoutes);
// API routes
app.use("/api", apiRouter);
app.use("/api/sos", sosRoutes);

// 404 then error handler (order matters)
app.use(notFound);
app.use(errorHandler);

/* --------------------------- HTTP + Socket.IO ----------------------------- */
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: CORS_OPTIONS,
  transports: ["websocket", "polling"],
  pingTimeout: 25_000,
  pingInterval: 20_000,
});

// Register namespaces if available
if (typeof registerPublicNamespace === "function") {
  registerPublicNamespace(io);
}
if (typeof registerDriverNamespace === "function") {
  registerDriverNamespace(io);
}

// Make io available to controllers (e.g., to broadcast updates)
app.set("io", io);

/* ---------------------------- Start & Shutdown ---------------------------- */
async function start() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      logger.error("MONGODB_URI is not set");
      process.exit(1);
    }

    await connectDB(mongoUri);

    server.listen(PORT, () => {
      logger.info(
        {
          port: PORT,
          env: NODE_ENV,
          apiBase: process.env.PUBLIC_API_BASE || `http://localhost:${PORT}`,
          publicWs:
            process.env.PUBLIC_WS_URL || `ws://localhost:${PORT}/public`,
          cors: allowAll ? "*" : FRONTEND_ORIGIN,
        },
        "server listening"
      );
    });
  } catch (err) {
    logger.error({ err: err?.message || err }, "failed to start server");
    process.exit(1);
  }
}

function gracefulShutdown(signal) {
  return async () => {
    try {
      logger.warn({ signal }, "shutting down...");
      // Stop accepting new connections
      await new Promise((resolve) => server.close(() => resolve()));
      // Close websockets
      await new Promise((resolve) => io.close(() => resolve()));
      // Close Mongo
      const mongoose = require("mongoose");
      if (mongoose.connection.readyState) {
        await mongoose.connection.close();
      }
      logger.info("shutdown complete");
      process.exit(0);
    } catch (e) {
      logger.error({ err: e?.message || e }, "shutdown error");
      process.exit(1);
    }
  };
}

// Handle signals & crashes
process.on("SIGINT", gracefulShutdown("SIGINT"));
process.on("SIGTERM", gracefulShutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "unhandledRejection");
});
process.on("uncaughtException", (err) => {
  logger.error({ err }, "uncaughtException");
  process.exit(1);
});

// Boot
start();

// Export for testing if needed
module.exports = server;
