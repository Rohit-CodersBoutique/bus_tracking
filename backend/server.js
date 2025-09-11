// server.js
// Merged and conflict-resolved server bootstrap for bus-tracking-backend
// - Keeps Stripe webhook raw mount BEFORE express.json()
// - Combines security, logging, rate-limiting, Socket.IO namespaces
// - Adds graceful shutdown and optional logger fallback

require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');

// DB connector (expect connectDB to be an exported function)
let connectDB;
try {
  ({ connectDB } = require('./config/db'));
} catch (e) {
  try {
    connectDB = require('./config/db');
  } catch (err) {
    console.error('Failed to require ./config/db:', err.message || err);
  }
}

// Optional logger (fallback to console)
let logger = console;
try {
  logger = require('./config/logger');
} catch (e) {}

// Routes (merge of both branches)
let authRoutes = null;
let apiRouter = null;
let driverRoutes = null;
let busRoutes = null;
let reportRoutes = null;
let bookingRoutes = null;
let paymentRoutes = null;
let sosRoutes = null;
let notFound = null;
let errorHandler = null;

try { authRoutes = require('./routes/authRoutes'); } catch (e) {}
try { apiRouter = require('./routes'); } catch (e) {}
try { driverRoutes = require('./routes/driverRoutes'); } catch (e) {}
try { busRoutes = require('./routes/busRoutes'); } catch (e) {}
try { reportRoutes = require('./routes/reportRoutes'); } catch (e) {}
try { bookingRoutes = require('./routes/bookingRoutes'); } catch (e) {}
try { paymentRoutes = require('./routes/paymentRoutes'); } catch (e) {}
try { sosRoutes = require('./routes/sosRoutes'); } catch (e) {}
try { notFound = require('./middlewares/notFound'); } catch (e) {}
try { errorHandler = require('./middlewares/errorHandler'); } catch (e) {}

// Socket namespace registration helpers
let registerPublicNamespace = null;
let registerDriverNamespace = null;
try {
  ({ registerPublicNamespace } = require('./sockets/wsHandler'));
} catch (e) {}
try {
  ({ registerDriverNamespace } = require('./sockets/driverSocket'));
} catch (e) {}

// Booking webhook raw handler (Stripe)
let webhookRaw = null;
try {
  ({ webhookRaw } = require('./controllers/bookingController'));
} catch (e) {
  try {
    webhookRaw = require('./controllers/bookingController').webhookRaw;
  } catch (err) {}
}

/* ----------------------------- ENV & Defaults ----------------------------- */
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT || 5000);

// FRONTEND_ORIGIN can be a single origin or comma-separated list
const FRONTEND_ORIGIN = (process.env.FRONTEND_ORIGIN || '*')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const allowAll = FRONTEND_ORIGIN.length === 1 && FRONTEND_ORIGIN[0] === '*';
const CORS_OPTIONS = allowAll
  ? { origin: true, credentials: true }
  : { origin: FRONTEND_ORIGIN, credentials: true };

/* --------------------------------- App ----------------------------------- */
const app = express();
app.set('trust proxy', 1);

// Mount Stripe/booking webhook raw BEFORE express.json()
if (webhookRaw) {
  app.post('/api/bookings/webhook', bodyParser.raw({ type: 'application/json' }), webhookRaw);
}

// Security & basics
app.use(helmet());
app.use(cors(CORS_OPTIONS));
app.use(express.json({ limit: '1mb' }));

// Rate limiting (configurable)
app.use(
  rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || `${15 * 60 * 1000}`, 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '300', 10),
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests, please try again later.' },
  })
);

// HTTP request logging
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));

/* ------------------------------- Routes --------------------------------- */
// Health checks and root
app.get('/', (_req, res) => res.json({ ok: true, name: 'bus-tracking-backend', env: NODE_ENV }));
app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Mount known route modules if they exist
if (authRoutes) app.use('/api/auth', authRoutes);
if (driverRoutes) app.use('/api/driver', driverRoutes);
if (busRoutes) app.use('/api/bus', busRoutes);
if (reportRoutes) app.use('/api/report', reportRoutes);
if (bookingRoutes) app.use('/api/bookings', bookingRoutes);
if (paymentRoutes) app.use('/api/payment', paymentRoutes);
if (sosRoutes) app.use('/api/sos', sosRoutes);
if (apiRouter) app.use('/api', apiRouter);

// Fallback 404 and error handler (if present)
if (notFound) app.use(notFound);
if (errorHandler) app.use(errorHandler);
else {
  // Simple error handler if project doesn't provide one
  app.use((err, _req, res, _next) => {
    logger.error ? logger.error(err) : console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'internal error' });
  });
}

/* --------------------------- HTTP + Socket.IO ----------------------------- */
const server = http.createServer(app);
const { Server: SocketIOServer } = require('socket.io');
const io = new SocketIOServer(server, {
  cors: CORS_OPTIONS,
  transports: ['websocket', 'polling'],
  pingTimeout: 25000,
  pingInterval: 20000,
});

// Register namespaces if available
if (typeof registerPublicNamespace === 'function') {
  registerPublicNamespace(io);
}
if (typeof registerDriverNamespace === 'function') {
  registerDriverNamespace(io);
}

// Make io available to controllers
app.set('io', io);

/* ----------------------- Auto-cancel PENDING tickets job ------------------ */
try {
  const Ticket = require('./models/Ticket');
  const TTL_MINUTES = parseInt(process.env.AUTO_CANCEL_MINUTES || '15', 10);
  cron.schedule('* * * * *', async () => {
    try {
      const cutoff = new Date(Date.now() - TTL_MINUTES * 60 * 1000);
      const result = await Ticket.updateMany(
        { status: 'PENDING', createdAt: { $lt: cutoff } },
        { $set: { status: 'CANCELLED' } }
      );
      if (result.modifiedCount) console.log(`Auto-cancelled ${result.modifiedCount} tickets older than ${TTL_MINUTES} minutes`);
    } catch (err) {
      console.error('Auto-cancel job failed', err);
    }
  });
} catch (e) {
  // Ticket model not present — skip job
}

/* ---------------------------- Start & Shutdown ---------------------------- */
async function start() {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      logger.error ? logger.error('MONGODB_URI / MONGO_URI is not set') : console.error('MONGODB_URI / MONGO_URI is not set');
      process.exit(1);
    }

    if (typeof connectDB === 'function') {
      await connectDB(mongoUri);
    } else {
      // try mongoose connect as fallback
      const mongoose = require('mongoose');
      await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
    }

    server.listen(PORT, () => {
      logger.info
        ? logger.info({ port: PORT, env: NODE_ENV, cors: allowAll ? '*' : FRONTEND_ORIGIN }, 'server listening')
        : console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error ? logger.error({ err: err?.message || err }, 'failed to start server') : console.error('failed to start server', err);
    process.exit(1);
  }
}

function gracefulShutdown(signal) {
  return async () => {
    try {
      logger.warn ? logger.warn({ signal }, 'shutting down...') : console.warn('shutting down...', signal);
      // Stop accepting new connections
      await new Promise((resolve) => server.close(() => resolve()));
      // Close websockets
      await new Promise((resolve) => io.close(() => resolve()));
      // Close Mongo
      const mongoose = require('mongoose');
      if (mongoose.connection.readyState) {
        await mongoose.connection.close();
      }
      logger.info ? logger.info('shutdown complete') : console.log('shutdown complete');
      process.exit(0);
    } catch (e) {
      logger.error ? logger.error({ err: e?.message || e }, 'shutdown error') : console.error('shutdown error', e);
      process.exit(1);
    }
  };
}

// Handle signals & crashes
process.on('SIGINT', gracefulShutdown('SIGINT'));
process.on('SIGTERM', gracefulShutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error ? logger.error({ reason }, 'unhandledRejection') : console.error('unhandledRejection', reason);
});
process.on('uncaughtException', (err) => {
  logger.error ? logger.error({ err }, 'uncaughtException') : console.error('uncaughtException', err);
  process.exit(1);
});

// Boot
start();

// Export for testing if needed
module.exports = server;
