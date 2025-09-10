// FILE: backend/server.js
// Replace or merge with your existing server.js (keeps Stripe webhook mount BEFORE express.json())

require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const { Server } = require('socket.io');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const cron = require('node-cron');

// Import DB connection (your project's connectDB)
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const driverRoutes = require('./routes/driverRoutes');
const busRoutes = require('./routes/busRoutes');
const reportRoutes = require('./routes/reportRoutes');
const bookingRoutes = require('./routes/bookingRoutes'); // existing Stripe bookings
const paymentRoutes = require('./routes/paymentRoutes'); // new

// Import WebSocket handler
const wsHandler = require('./sockets/wsHandler');

// Import booking webhook raw handler (Stripe)
const { webhookRaw } = require('./controllers/bookingController');

// App setup
const app = express();
const server = http.createServer(app);

// Mount Stripe/booking webhook raw BEFORE express.json()
app.post('/api/bookings/webhook', bodyParser.raw({ type: 'application/json' }), webhookRaw);

// Middleware
app.use(cors());
app.use(morgan('dev'));

// Global rate limiter (you can scope to specific routes if desired)
app.use(
  rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || `${15 * 60 * 1000}`, 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Body parser for JSON routes
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/bus', busRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/bookings', bookingRoutes); // existing booking endpoints (create-intent, confirm)
app.use('/api/payment', paymentRoutes); // payment endpoints

// Root
app.get('/', (req, res) => res.json({ message: 'Bus Tracking API is running 🚍' }));

// Connect DB (your existing connectDB likely uses mongoose.connect)
connectDB();

// Socket.IO setup
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});
wsHandler(io);

// Auto-cancel PENDING tickets job
const Ticket = require('./models/Ticket');
const TTL_MINUTES = parseInt(process.env.AUTO_CANCEL_MINUTES || '15', 10);
cron.schedule('* * * * *', async () => {
  try {
    const cutoff = new Date(Date.now() - TTL_MINUTES * 60 * 1000);
    const result = await Ticket.updateMany({ status: 'PENDING', createdAt: { $lt: cutoff } }, { $set: { status: 'CANCELLED' } });
    if (result.modifiedCount) console.log(`Auto-cancelled ${result.modifiedCount} tickets older than ${TTL_MINUTES} minutes`);
  } catch (err) {
    console.error('Auto-cancel job failed', err);
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'internal error' });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
