// FILE: backend/routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

// Rate limiter - apply to payment endpoints
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  max: parseInt(process.env.RATE_LIMIT_MAX || '20', 10),
  standardHeaders: true,
  legacyHeaders: false
});

// validation error helper
function checkValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
}

// webhook signature verification middleware (HMAC SHA256)
// header: x-webhook-signature
function verifyWebhookSignature(req, res, next) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) return next(); // in dev, if no secret set, skip
  const signature = req.headers['x-webhook-signature'] || req.headers['x-signature'];
  if (!signature) return res.status(400).send('missing signature');
  const payloadString = JSON.stringify(req.body);
  const hmac = crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  if (hmac !== signature) return res.status(401).send('invalid signature');
  next();
}

// POST /api/payment/book
router.post(
  '/book',
  limiter,
  [
    body('amount').isNumeric().withMessage('amount must be numeric'),
    body('phone').isString().isLength({ min: 7 }).withMessage('phone required'),
    body('busNumber').optional().isString(),
    body('routeNum').optional().isString(),
    body('stopName').optional().isString(),
    body('destination').optional().isString(),
    body('arrivalTs').optional().isISO8601()
  ],
  checkValidation,
  paymentController.book
);

// POST /api/payment/confirm
router.post(
  '/confirm',
  limiter,
  [body('ticketId').isString(), body('status').isString()],
  checkValidation,
  paymentController.confirm
);

// POST /api/payment/webhook
// gateways may post JSON; verify signature then pass to controller.webhook
router.post('/webhook', express.json(), verifyWebhookSignature, paymentController.webhook);

module.exports = router;
