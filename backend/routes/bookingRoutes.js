// backend/routes/bookingRoutes.js  (no express-validator)
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// simple validation helper
function validate(rules) {
  return (req, res, next) => {
    const errors = [];
    for (const rule of rules) {
      const { field, check, message } = rule;
      const val = req.body[field] ?? req.params[field];
      if (!check(val)) errors.push({ field, message });
    }
    if (errors.length) return res.status(400).json({ errors });
    next();
  };
}

/**
 * @route   POST /api/bookings/create
 * body: { busId, userId, seatNumber, amount }
 */
router.post(
  '/create',
  validate([
    { field: 'busId', check: v => typeof v === 'string' && v.trim() !== '', message: 'busId is required' },
    { field: 'userId', check: v => typeof v === 'string' && v.trim() !== '', message: 'userId is required' },
    { field: 'seatNumber', check: v => typeof v === 'string' && v.trim() !== '', message: 'seatNumber is required' },
    { field: 'amount', check: v => typeof v === 'number' || (!isNaN(Number(v)) && v !== ''), message: 'amount must be numeric' }
  ]),
  bookingController.createBooking
);

/**
 * @route   POST /api/bookings/confirm
 * body: { bookingId, status }
 */
router.post(
  '/confirm',
  validate([
    { field: 'bookingId', check: v => typeof v === 'string' && v.trim() !== '', message: 'bookingId is required' },
    { field: 'status', check: v => ['PENDING','PAID','CANCELLED'].includes(String(v)), message: 'Invalid status' }
  ]),
  bookingController.confirmBooking
);

/**
 * GET /api/bookings/user/:userId
 * Get all bookings for a specific user
 */
router.get(
  '/user/:userId',
  (req, res, next) => {
    const userId = req.params.userId;
    if (!userId || typeof userId !== 'string') return res.status(400).json({ errors: [{ field: 'userId', message: 'User ID required' }] });
    next();
  },
  bookingController.getUserBookings
);

/**
 * GET /api/bookings/:id
 */
router.get(
  '/:id',
  (req, res, next) => {
    const id = req.params.id;
    if (!id || typeof id !== 'string') return res.status(400).json({ errors: [{ field: 'id', message: 'Booking ID required' }] });
    next();
  },
  bookingController.getBooking
);

/**
 * DELETE /api/bookings/:id
 */
router.delete(
  '/:id',
  (req, res, next) => {
    const id = req.params.id;
    if (!id || typeof id !== 'string') return res.status(400).json({ errors: [{ field: 'id', message: 'Booking ID required' }] });
    next();
  },
  bookingController.cancelBooking
);

module.exports = router;
