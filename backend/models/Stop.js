const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true, index: true },
    city: { type: String, trim: true, index: true },
    geom: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true } // [lon, lat]
    },
    amenities: { type: [String], default: [] },
    zone: { type: String, trim: true }
  },
  { timestamps: true }
);

stopSchema.index({ geom: '2dsphere' });

module.exports = mongoose.model('Stop', stopSchema);
