const mongoose = require("mongoose");

const crowdEstimateSchema = new mongoose.Schema(
  {
    bus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
    occupancy: { type: Number, required: true }, // passengers onboard
    source: { type: String, enum: ["driver", "sensor", "ml"], default: "driver" },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CrowdEstimate", crowdEstimateSchema);
