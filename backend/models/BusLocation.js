const mongoose = require("mongoose");

const busLocationSchema = new mongoose.Schema(
  {
    bus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    heading: { type: Number },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("BusLocation", busLocationSchema);
