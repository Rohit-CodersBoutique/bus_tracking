const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    code: { type: String, trim: true, index: true },  // e.g., R12
    city: { type: String, trim: true, index: true },
    stopIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Stop', index: true }],
    polyline: { type: String },                        // optional encoded polyline
    color: { type: String, default: '#1E88E5' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

routeSchema.index({ city: 1, code: 1 }, { sparse: true, unique: false });

module.exports = mongoose.model('Route', routeSchema);
