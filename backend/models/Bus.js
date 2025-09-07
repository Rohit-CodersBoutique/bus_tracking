const mongoose = require("mongoose");

const busSchema = new mongoose.Schema(
  {
    vehicleNo: { type: String, required: true, unique: true },
    route: { type: mongoose.Schema.Types.ObjectId, ref: "Route", required: true },
    capacity: { type: Number, default: 50 },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bus", busSchema);
