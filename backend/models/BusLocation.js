const mongoose = require('mongoose');

const busLocationSchema = new mongoose.Schema(
  {
    bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true, index: true },
    ts: { type: Date, default: Date.now, index: true },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    heading: { type: Number },
    accuracy: { type: Number },
    // GeoJSON (optional, enables 2dsphere queries on trace points)
    loc: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: undefined } // [lon, lat]
    },
    matched: { roadId: String, snappedLat: Number, snappedLon: Number } // if you map-match later
  },
  { timestamps: false }
);

busLocationSchema.index({ bus: 1, ts: -1 });
busLocationSchema.index({ loc: '2dsphere' }, { sparse: true });

module.exports = mongoose.model('BusLocation', busLocationSchema);
