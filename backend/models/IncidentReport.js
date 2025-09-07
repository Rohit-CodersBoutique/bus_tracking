const mongoose = require("mongoose");

const incidentReportSchema = new mongoose.Schema(
  {
    route: { type: mongoose.Schema.Types.ObjectId, ref: "Route" },
    kind: { type: String, required: true }, // accident, crime, delay, etc.
    description: { type: String },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("IncidentReport", incidentReportSchema);
