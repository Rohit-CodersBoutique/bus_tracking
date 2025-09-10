// FILE: backend/controllers/paymentController.js
const Ticket = require('../models/Ticket');
const { genTxnId, buildUpiUri } = require('../services/upiService');
const { sendSms, bookingSmsTemplate, paidSmsTemplate } = require('../services/smsService');

/**
 * POST /api/payment/book
 * Body: { busId?, busNumber, routeNum, stopName, arrivalTs, destination, amount, phone }
 * Response: { ticketId, upiUri, tr }
 */
exports.book = async (req, res, next) => {
  try {
    const { busId, busNumber, routeNum, stopName, arrivalTs, destination, amount, phone } = req.body;
    if (!amount || !phone) return res.status(400).json({ message: 'amount and phone required' });

    // idempotency: generate tr and attempt to create ticket; on duplicate tr regenerate a few times
    let tr = genTxnId();
    let ticket = null;
    for (let attempts = 0; attempts < 3; attempts++) {
      try {
        ticket = await Ticket.create({
          bus: busId,
          busNumber,
          routeNum,
          stopName,
          arrivalTs: arrivalTs ? new Date(arrivalTs) : undefined,
          destination,
          amount,
          phone,
          tr
        });
        break;
      } catch (e) {
        // duplicate tr collision
        if (e.code === 11000 && e.keyPattern && e.keyPattern.tr) {
          tr = genTxnId();
          continue;
        }
        throw e;
      }
    }
    if (!ticket) return res.status(500).json({ message: 'could not create ticket' });

    const upiUri = buildUpiUri({
      pa: process.env.UPI_PAYEE_VPA,
      pn: process.env.UPI_PAYEE_NAME,
      am: amount,
      tn: `Ticket ${ticket._id}`,
      tr
    });

    const smsBody = bookingSmsTemplate({ ticketId: ticket._id, upiUri, amount, busNumber, routeNum, stopName });
    await sendSms(phone, smsBody);

    res.status(201).json({ ticketId: ticket._id, upiUri, tr });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/payment/confirm
 * Body: { ticketId, tr?, upiTxnId?, status, gatewayPayload? }
 * idempotent
 */
exports.confirm = async (req, res, next) => {
  try {
    const { ticketId, tr, upiTxnId, status, gatewayPayload } = req.body;
    if (!ticketId || !status) return res.status(400).json({ message: 'ticketId and status are required' });

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) return res.status(404).json({ message: 'ticket not found' });

    // if already PAID, return ok
    if (ticket.status === 'PAID') return res.json({ ok: true, ticket });

    if (status === 'SUCCESS') {
      ticket.status = 'PAID';
      ticket.upiTxnId = upiTxnId || tr || ticket.upiTxnId;
      ticket.paymentLogs = ticket.paymentLogs || [];
      ticket.paymentLogs.push({ status: 'SUCCESS', at: new Date(), gatewayPayload });
      await ticket.save();

      const sms = paidSmsTemplate(ticket);
      await sendSms(ticket.phone, sms);
      return res.json({ ok: true, ticket });
    }

    if (status === 'FAILED' || status === 'CANCELLED') {
      ticket.status = 'CANCELLED';
      ticket.paymentLogs = ticket.paymentLogs || [];
      ticket.paymentLogs.push({ status, at: new Date(), gatewayPayload });
      await ticket.save();
      await sendSms(ticket.phone, `Your payment for ticket ${ticket._id} failed or was cancelled.`);
      return res.json({ ok: true, ticket });
    }

    res.status(400).json({ ok: false, message: 'unknown status' });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/payment/webhook
 * Expects a gateway payload and optional signature verification done in routes middleware.
 */
exports.webhook = async (req, res, next) => {
  try {
    const payload = req.body;
    const { ticketId, tr, upiTxnId, status } = payload;
    // reuse confirm logic
    req.body = { ticketId, tr, upiTxnId, status, gatewayPayload: payload };
    return exports.confirm(req, res, next);
  } catch (err) {
    next(err);
  }
};
