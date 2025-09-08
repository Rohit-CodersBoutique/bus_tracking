const mongoose = require('mongoose');

const stopTimeSchema = new mongoose.Schema(
  {
    stop: { type: mongoose.Schema.Types.ObjectId, ref: 'Stop', required: true },
    scheduled: Date,
    actual: Date,
    dwellSec: { type: Number, default: 0 }
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true, index: true },
    bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', index: true },
    serviceDate: { type: String, required: true, index: true }, // 'YYYY-MM-DD' local
    startTime: Date,
    endTime: Date,
    stopTimes: { type: [stopTimeSchema], default: [] },
    status: { type: String, enum: ['PLANNED','IN_PROGRESS','COMPLETED','CANCELLED'], default: 'PLANNED', index: true }
  },
  { timestamps: true }
);

tripSchema.index({ route: 1, serviceDate: 1, status: 1 });

module.exports = mongoose.model('Trip', tripSchema);
