const mongoose = require('mongoose');

const busSchema = new mongoose.Schema(
  {
    vehicleNo: { type: String, required: true, unique: true, trim: true, index: true },
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true, index: true },
    capacity: { type: Number, default: 50, min: 1 },
    active: { type: Boolean, default: true, index: true },
    lastKnown: {
      ts: { type: Date },
      lat: { type: Number },
      lon: { type: Number },
      speed: { type: Number },
      heading: { type: Number }
    },
    currentTripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bus', busSchema);
