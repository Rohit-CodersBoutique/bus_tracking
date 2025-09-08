const mongoose = require('mongoose');

const incidentReportSchema = new mongoose.Schema(
  {
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', index: true },
    bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', index: true },
    stop: { type: mongoose.Schema.Types.ObjectId, ref: 'Stop', index: true },
    kind: { type: String, enum: ['accident','crime','delay','breakdown','other'], required: true, index: true },
    description: { type: String, trim: true, maxlength: 2000 },
    severity: { type: Number, min: 1, max: 5, default: 3 },
    status: { type: String, enum: ['OPEN','ACK','RESOLVED'], default: 'OPEN', index: true },
    ts: { type: Date, default: Date.now, index: true },
    lat: Number,
    lon: Number
  },
  { timestamps: true }
);

incidentReportSchema.index({ kind: 1, ts: -1 });

module.exports = mongoose.model('IncidentReport', incidentReportSchema);
