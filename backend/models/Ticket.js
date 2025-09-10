// FILE: backend/models/Ticket.js
// Mongoose model for ticket/payment
const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
  bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus' },
  busNumber: { type: String },
  routeNum: { type: String },
  stopName: { type: String },
  arrivalTs: { type: Date },
  destination: { type: String },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['PENDING', 'PAID', 'CANCELLED'], default: 'PENDING', index: true },
  phone: { type: String, required: true, index: true },
  upiTxnId: { type: String, index: true },
  tr: { type: String, unique: true, sparse: true }, // idempotency key / generated txn id
  paymentLogs: [{ type: Object }],
  createdAt: { type: Date, default: Date.now, index: true }
});

// Optional compound index to help dedupe similar bookings
TicketSchema.index({ phone: 1, busNumber: 1, routeNum: 1, stopName: 1 });

module.exports = mongoose.model('Ticket', TicketSchema);
