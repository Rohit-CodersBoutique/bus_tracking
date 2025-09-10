const express = require("express");
const { body, param, validationResult } = require("express-validator");
const router = express.Router();
const bookingController = require("../controllers/bookingController");

// helper to check validation results
function checkValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

/**
 * @route   POST /api/bookings/create
 * @desc    Create a new booking (generic booking flow, not UPI-specific)
 * @body    { busId, userId, seatNumber, amount }
 */
router.post(
  "/create",
  [
    body("busId").isString().withMessage("busId is required"),
    body("userId").isString().withMessage("userId is required"),
    body("seatNumber").isString().withMessage("seatNumber is required"),
    body("amount").isNumeric().withMessage("amount must be numeric"),
  ],
  checkValidation,
  bookingController.createBooking
);

/**
 * @route   POST /api/bookings/confirm
 * @desc    Confirm a booking (after payment, etc.)
 * @body    { bookingId, status }
 */
router.post(
  "/confirm",
  [
    body("bookingId").isString().withMessage("bookingId is required"),
    body("status").isIn(["PENDING", "PAID", "CANCELLED"]).withMessage("Invalid status"),
  ],
  checkValidation,
  bookingController.confirmBooking
);

/**
 * @route   GET /api/bookings/:id
 * @desc    Get booking details by ID
 */
router.get(
  "/:id",
  [param("id").isString().withMessage("Booking ID required")],
  checkValidation,
  bookingController.getBooking
);

/**
 * @route   DELETE /api/bookings/:id
 * @desc    Cancel a booking
 */
router.delete(
  "/:id",
  [param("id").isString().withMessage("Booking ID required")],
  checkValidation,
  bookingController.cancelBooking
);

module.exports = router;
