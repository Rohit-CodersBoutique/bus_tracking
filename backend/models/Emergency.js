const mongoose = require("mongoose");

const EmergencySchema = new mongoose.Schema({
  userId: { type: String, default: null }, // optional if you have auth
  userPhone: { type: String, default: null },
  serviceId: { type: String, default: null }, // e.g. 'police','medical','women'
  type: { type: String, default: "general" }, // readable type
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  message: { type: String, default: "" },
  busId: { type: String, default: null },
  status: { type: String, default: "pending" }, // pending/resolved/completed
  metadata: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Emergency", EmergencySchema);
