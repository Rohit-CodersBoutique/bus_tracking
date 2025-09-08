// server.js
// Bootstraps Express HTTP API + Socket.IO namespaces (public/driver)

require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server: SocketIOServer } = require('socket.io');

const { connectDB } = require('./config/db');
const logger = require('./config/logger');

const apiRouter = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const { registerPublicNamespace } = require('./sockets/wsHandler');
const { registerDriverNamespace } = require('./sockets/driverSocket');

/* ----------------------------- ENV & Defaults ----------------------------- */
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT || 8080);

// FRONTEND_ORIGIN can be a single origin or comma-separated list
const FRONTEND_ORIGIN = (process.env.FRONTEND_ORIGIN || '*')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

const CORS_OPTIONS = {
  origin: FRONTEND_ORIGIN.length === 1 && FRONTEND_ORIGIN[0] === '*'
    ? '*'
    : FRONTEND_ORIGIN,
  credentials: true
};

/* --------------------------------- App ----------------------------------- */
const app = express();
app.set('trust proxy', 1);

// Security & basics
app.use(helmet());
app.use(cors(CORS_OPTIONS));
app.use(express.json({ limit: '1mb' }));
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));

// Health
app.get('/', (_req, res) => {
  res.json({ ok: true, name: 'bus-tracking-backend', env: NODE_ENV });
});
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// API routes
app.use('/api', apiRouter);

// 404 then error handler (order matters)
app.use(notFound);
app.use(errorHandler);

/* --------------------------- HTTP + Socket.IO ----------------------------- */
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: CORS_OPTIONS,
  // (optional) tune transports/timeouts for spotty networks
  transports: ['websocket', 'polling'],
  pingTimeout: 25_000,
  pingInterval: 20_000
});

// Register namespaces
registerPublicNamespace(io);
registerDriverNamespace(io);

// Make io available to controllers (e.g., to broadcast updates)
app.set('io', io);

/* ---------------------------- Start & Shutdown ---------------------------- */
async function start() {
  try {
    await connectDB(process.env.MONGODB_URI);
    server.listen(PORT, () => {
      logger.info(
        {
          port: PORT,
          env: NODE_ENV,
          apiBase: process.env.PUBLIC_API_BASE || `http://localhost:${PORT}`,
          publicWs: process.env.PUBLIC_WS_URL || `ws://localhost:${PORT}/public`
        },
        'server listening'
      );
    });
  } catch (err) {
    logger.error({ err: err?.message || err }, 'failed to start server');
    process.exit(1);
  }
}

function gracefulShutdown(signal) {
  return async () => {
    try {
      logger.warn({ signal }, 'shutting down...');
      // Close HTTP + WS
      await new Promise((resolve) => io.close(() => resolve()));
      await new Promise((resolve) => server.close(() => resolve()));
      // Close Mongo (handled in config/db via process handlers, but double-sure)
      const mongoose = require('mongoose');
      if (mongoose.connection.readyState) {
        await mongoose.connection.close();
      }
      logger.info('shutdown complete');
      process.exit(0);
    } catch (e) {
      logger.error({ err: e?.message || e }, 'shutdown error');
      process.exit(1);
    }
  };
}

process.on('SIGINT', gracefulShutdown('SIGINT'));
process.on('SIGTERM', gracefulShutdown('SIGTERM'));

// Boot
start();

module.exports = server;
