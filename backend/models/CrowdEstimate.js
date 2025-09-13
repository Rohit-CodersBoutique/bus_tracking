const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const CrowdEstimateSchema = new Schema(
  {
    busId: { type: Schema.Types.ObjectId, ref: 'Bus', index: true },
    tripId: { type: Schema.Types.ObjectId, ref: 'Trip' },
    ts: { type: Date, required: true, index: true },
    level: { type: String, enum: ['LOW', 'MED', 'HIGH'], required: true },
    source: { type: String, enum: ['DRIVER', 'USER', 'ML'], default: 'DRIVER' },
    confidence: { type: Number, default: 0.6, min: 0, max: 1 }
  },
  { timestamps: true }
);

CrowdEstimateSchema.index({ busId: 1, ts: -1 });

module.exports = model('CrowdEstimate', CrowdEstimateSchema);
