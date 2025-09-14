/**
 * backend/controllers/bookingController.js
 *
 * Booking controller:
 * - createBooking      : create a booking record (PENDING)
 * - confirmBooking     : mark booking as PAID/CANCELLED and notify user
 * - getBooking         : fetch booking by id
 * - cancelBooking      : cancel booking
 * - webhookRaw         : handle raw webhook payloads (Stripe-style) and delegate to confirmBooking
 *
 * Notes:
 * - This file expects a Mongoose model `Booking` at ../models/Booking.
 * - It uses ../services/smsService to send SMS. smsService simulates SMS when Twilio isn't configured.
 * - Keep payloads minimal and idempotent. confirmBooking is safe to call multiple times.
 */

const { Types: { ObjectId } } = require('mongoose');
const Booking = require('../models/Booking'); // ensure this file exists
const { sendSms, bookingSmsTemplate, paidSmsTemplate } = require('../services/smsService');

// Optional: use Stripe library for webhook verification if STRIPE_SECRET is set
let stripe = null;
if (process.env.STRIPE_SECRET) {
  try {
    // lazily require to avoid failing when stripe isn't installed
    // Install stripe only if you use Stripe webhooks
    // npm install stripe
    stripe = require('stripe')(process.env.STRIPE_SECRET);
  } catch (e) {
    // stripe not installed; webhookRaw will fallback to simple JSON parsing
    stripe = null;
  }
}

/* Helper: minimal booking payload sanitizer */
function sanitizeBookingPayload(body) {
  return {
    busId: body.busId || null,
    userId: body.userId || body.user || null,
    seatNumber: body.seatNumber || body.seat || null,
    amount: body.amount != null ? Number(body.amount) : null,
    phone: body.phone || body.userPhone || body.mobile || null,
    busNumber: body.busNumber || null,
    routeNum: body.routeNum || null,
    stopName: body.stopName || null,
    arrivalTs: body.arrivalTs ? new Date(body.arrivalTs) : null,
    destination: body.destination || null
  };
}

/* Create a new booking (PENDING) */
exports.createBooking = async (req, res, next) => {
  try {
    const payload = sanitizeBookingPayload(req.body);

    // Basic validation
    if (!payload.amount || !payload.phone) {
      return res.status(400).json({ message: 'amount and phone are required' });
    }

    const doc = {
      bus: payload.busId ? ObjectId.isValid(payload.busId) ? payload.busId : undefined : undefined,
      busNumber: payload.busNumber,
      routeNum: payload.routeNum,
      seatNumber: payload.seatNumber,
      stopName: payload.stopName,
      arrivalTs: payload.arrivalTs,
      destination: payload.destination,
      amount: payload.amount,
      currency: 'INR',
      status: 'PENDING',
      phone: payload.phone
    };

    const booking = await Booking.create(doc);

    // Send initial SMS with booking id and instructions (if desired)
    // Reuse bookingSmsTemplate (if it expects different fields adapt accordingly)
    const smsBody = bookingSmsTemplate
      ? bookingSmsTemplate({ ticketId: booking._id, upiUri: '', amount: booking.amount, busNumber: booking.busNumber, routeNum: booking.routeNum, stopName: booking.stopName })
      : `Your booking id: ${booking._id} - amount INR ${booking.amount}`;

    await sendSms(booking.phone, smsBody);

    return res.status(201).json({ ok: true, bookingId: booking._id, booking });
  } catch (err) {
    next(err);
  }
};

/* Confirm a booking (idempotent) */
exports.confirmBooking = async (req, res, next) => {
  try {
    const { bookingId, status, gatewayPayload, upiTxnId } = req.body;

    if (!bookingId || !status) {
      return res.status(400).json({ message: 'bookingId and status are required' });
    }

    if (!ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: 'invalid bookingId' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'booking not found' });

    // If already PAID, return (idempotency)
    if (booking.status === 'PAID') return res.json({ ok: true, booking });

    if (status === 'SUCCESS' || status === 'PAID') {
      booking.status = 'PAID';
      booking.upiTxnId = upiTxnId || (gatewayPayload && gatewayPayload.txnId) || booking.upiTxnId;
      booking.paymentLogs = booking.paymentLogs || [];
      booking.paymentLogs.push({ status: 'SUCCESS', at: new Date(), gatewayPayload: gatewayPayload || null });

      await booking.save();

      // Send final ticket SMS in required format
      // Use paidSmsTemplate if available, otherwise build message
      const sms = (typeof paidSmsTemplate === 'function')
        ? paidSmsTemplate(booking)
        : [
            'Bus number',
            'Route num',
            'Bus stop',
            'Arrival time on that particular bus stop',
            'Destination ',
            'Money paid.',
            '',
            booking.busNumber || '',
            booking.routeNum || '',
            booking.stopName || '',
            booking.arrivalTs ? booking.arrivalTs.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '',
            booking.destination || '',
            `INR ${booking.amount}`
          ].join('\n');

      await sendSms(booking.phone, sms);

      return res.json({ ok: true, booking });
    }

    if (status === 'FAILED' || status === 'CANCELLED') {
      booking.status = 'CANCELLED';
      booking.paymentLogs = booking.paymentLogs || [];
      booking.paymentLogs.push({ status, at: new Date(), gatewayPayload: gatewayPayload || null });
      await booking.save();
      await sendSms(booking.phone, `Your payment for booking ${booking._id} failed or was cancelled.`);
      return res.json({ ok: true, booking });
    }

    return res.status(400).json({ ok: false, message: 'unknown status' });
  } catch (err) {
    next(err);
  }
};

/* Get booking by id */
exports.getBooking = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!ObjectId.isValid(id)) return res.status(400).json({ message: 'invalid id' });
    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ message: 'booking not found' });
    return res.json({ ok: true, booking });
  } catch (err) {
    next(err);
  }
};

/* Get user bookings */
exports.getUserBookings = async (req, res, next) => {
  try {
    const userId = req.params.userId;
    if (!ObjectId.isValid(userId)) return res.status(400).json({ message: 'invalid userId' });
    
    const bookings = await Booking.find({ user: userId }).sort({ createdAt: -1 });
    return res.json({ ok: true, bookings });
  } catch (err) {
    next(err);
  }
};

/* Cancel a booking */
exports.cancelBooking = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!ObjectId.isValid(id)) return res.status(400).json({ message: 'invalid id' });
    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ message: 'booking not found' });

    booking.status = 'CANCELLED';
    booking.paymentLogs = booking.paymentLogs || [];
    booking.paymentLogs.push({ status: 'CANCELLED_BY_USER', at: new Date() });
    await booking.save();

    await sendSms(booking.phone, `Your booking ${booking._id} has been cancelled.`);

    return res.json({ ok: true, booking });
  } catch (err) {
    next(err);
  }
};

/**
 * webhookRaw
 *
 * This handler expects raw body (bodyParser.raw) mounted in server.js for the webhook route.
 * If Stripe is configured (STRIPE_SECRET present and stripe package installed), it will verify signature using
 * the header 'stripe-signature'. Otherwise it will attempt to parse JSON and use the payload fields.
 *
 * After extracting ticket/booking id and status, it delegates to exports.confirmBooking via a fake req/res.
 */
exports.webhookRaw = async (req, res, next) => {
  try {
    // If Stripe is configured, use it to construct event
    if (stripe && process.env.STRIPE_WEBHOOK_SECRET) {
      const sig = req.headers['stripe-signature'];
      if (!sig) return res.status(400).send('Missing Stripe signature header');
      let event;
      try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
      } catch (err) {
        console.error('Stripe webhook signature verification failed', err);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Example: handle payment_intent.succeeded
      if (event.type === 'payment_intent.succeeded') {
        const pi = event.data.object;
        // How you map payment intent to booking depends on your frontend (e.g., metadata.bookingId)
        const bookingId = (pi.metadata && pi.metadata.bookingId) || pi.metadata?.order_id;
        const upiTxnId = pi.id;
        // call confirmBooking
        req.body = { bookingId, status: 'SUCCESS', upiTxnId, gatewayPayload: pi };
        return exports.confirmBooking(req, res, next);
      }

      // other event types can be handled here
      return res.status(200).send('ignored');
    }

    // Fallback: parse raw JSON body
    let payload;
    try {
      // req.body is raw buffer because bodyParser.raw was used; convert to string then JSON
      payload = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body && Object.keys(req.body).length ? req.body : JSON.parse(req.body.toString()));
    } catch (err) {
      // if parsing fails, return bad request
      console.error('Webhook payload parse failed', err);
      return res.status(400).send('invalid payload');
    }

    // Expected payload shape: { bookingId, status, upiTxnId, ... }
    const { bookingId, status, upiTxnId } = payload;
    req.body = { bookingId, status, upiTxnId, gatewayPayload: payload };
    return exports.confirmBooking(req, res, next);
  } catch (err) {
    next(err);
  }
};
