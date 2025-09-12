// backend/models/Booking.js
const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
  bus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus" },
  busNumber: { type: String },
  routeNum: { type: String },
  seatNumber: { type: String }, // optional: seat reserved
  stopName: { type: String },
  arrivalTs: { type: Date },
  destination: { type: String },

  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // optional link to user

  amount: { type: Number, required: true },
  currency: { type: String, default: "INR" },

  phone: { type: String, required: true },

  status: {
    type: String,
    enum: ["PENDING", "PAID", "CANCELLED"],
    default: "PENDING",
    index: true,
  },

  upiTxnId: { type: String, index: true },

  paymentLogs: [{ type: Object }],

  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now },
});

// Middleware to update `updatedAt`
BookingSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Booking", BookingSchema);
