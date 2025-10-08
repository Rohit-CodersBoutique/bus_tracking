// backend/server.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const { Server } = require('socket.io');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');

const connectDB = require('./config/db');

// Routes (ensure these files exist)
const auth = require('./routes/auth');
const driverRoutes = require('./routes/driverRoutes');
const busRoutes = require('./routes/busRoutes');
const reportRoutes = require('./routes/reportRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const aiRoutes = require('./routes/aiRoutes');
const sosRoutes = require('./routes/sosRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');
const routeRoutes = require('./routes/routeRoutes');
const stopRoutes = require('./routes/stopRoutes');
const telemetryRoutes = require('./routes/telemetryRoutes');
const syncRoutes = require('./routes/syncRoutes');
const { registerDriverNamespace } = require('./sockets/driverSocket');
// WebSocket handler
const wsHandler = require('./sockets/wsHandler');

// Booking webhook raw
const { webhookRaw } = require('./controllers/bookingController');

const app = express();
const server = http.createServer(app);

// Mount raw webhook endpoint BEFORE express.json()
app.post('/api/bookings/webhook', bodyParser.raw({ type: 'application/json' }), webhookRaw);

// Regular middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'OPTIONS']
}));
app.use(morgan('dev'));

// Disable etag and add no-cache headers for dynamic JSON endpoints to avoid 304 and stale data issues
app.set('etag', false);
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
});

// global rate limiter
app.use(rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || (15 * 60 * 1000)),
  max: Number(process.env.RATE_LIMIT_MAX || 100),
  standardHeaders: true,
  legacyHeaders: false
}));

// JSON body parser
app.use(express.json());

app.use('/api/auth', auth);
app.use('/api/driver', driverRoutes);
app.use('/api/bus', busRoutes);
app.use('/api/buses', busRoutes); // Backward compatibility
app.use('/api/report', reportRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/route', routeRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/stop', stopRoutes);
app.use('/api/stops', stopRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', telemetryRoutes); // Telemetry routes for simultr compatibility
app.use('/api/sync', syncRoutes); // Data synchronization routes

// API root endpoint
app.get('/api', (req, res) => res.json({ message: 'Bus Tracking API is running 🚍', status: 'ok' }));

// Root
app.get('/', (req, res) => res.json({ message: 'Bus Tracking API is running 🚍' }));

// Start-up wrapper: connect DB then start server
(async () => {
  try {
    await connectDB();

    // Socket.IO setup AFTER DB connected (but before listening)
        // Socket.IO setup AFTER DB connected (but before listening)
    const io = new Server(server, {
      cors: { origin: process.env.CORS_ORIGIN || '*', methods: ['GET', 'POST'] }
    });
    wsHandler(io);

    // register /driver namespace handlers (activate sockets/driverSocket.js)
    registerDriverNamespace(io);

    // Make io available to routes/controllers
    app.set('io', io);
    app.use((req, _res, next) => {
      req.io = io;
      next();
    });

    // Auto-cancel PENDING tickets job (uses models, so DB should be connected)
    const Ticket = require('./models/Ticket');
    const TTL_MINUTES = parseInt(process.env.AUTO_CANCEL_MINUTES || '15', 10);
    cron.schedule('* * * * *', async () => {
      try {
        const cutoff = new Date(Date.now() - TTL_MINUTES * 60 * 1000);
        const result = await Ticket.updateMany(
          { status: 'PENDING', createdAt: { $lt: cutoff } },
          { $set: { status: 'CANCELLED' } }
        );
        if (result.modifiedCount) {
          console.log(`Auto-cancelled ${result.modifiedCount} tickets older than ${TTL_MINUTES} minutes`);
        }
      } catch (err) {
        console.error('Auto-cancel job failed', err);
      }
    });

    // Error handler (last middleware)
    // Error handler (last middleware) — now respects validation errors
      app.use((err, req, res, next) => {
      console.error('Unhandled error:', err);
      if (res.headersSent) return next(err);

      const status = err.status || 500;
      const payload = { message: err.message || 'internal error' };
      if (err.details) payload.details = err.details; // e.g. Joi validation errors
       res.status(status).json(payload);
    });


    // ---- Robust listen with retry on EADDRINUSE ----
    const DEFAULT_PORT = parseInt(process.env.PORT || '3001', 10);
    const MAX_TRIES = parseInt(process.env.PORT_TRIES || '5', 10); // try DEFAULT_PORT .. DEFAULT_PORT+MAX_TRIES-1

    let attempts = 0;
    function attemptListen(port) {
      attempts += 1;
      server.listen(port)
        .once('listening', () => {
          console.log(`🚀 Server running on port ${port}`);
        })
        .once('error', (err) => {
          if (err && err.code === 'EADDRINUSE') {
            console.warn(`Port ${port} already in use.`);
            if (attempts < MAX_TRIES) {
              const nextPort = port + 1;
              console.log(`Trying port ${nextPort} (attempt ${attempts + 1}/${MAX_TRIES})...`);
              // small delay to avoid tight loop
              setTimeout(() => attemptListen(nextPort), 200);
            } else {
              console.error(`Failed to bind after ${MAX_TRIES} attempts. Please free a port or set PORT env var.`);
              process.exit(1);
            }
          } else {
            console.error('Server listen error', err);
            process.exit(1);
          }
        });
    }

    attemptListen(DEFAULT_PORT);

  } catch (err) {
    console.error('Server startup failed, exiting process', err);
    process.exit(1); // fatal: cannot start without DB
  }
})();
