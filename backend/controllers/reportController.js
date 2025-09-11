// controllers/reportController.js
const IncidentReport = require("../models/IncidentReport");

exports.createReport = async (req, res) => {
  try {
    const { routeId, kind, description } = req.body;

    const report = new IncidentReport({ route: routeId, kind, description });
    await report.save();

    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getReportsByRoute = async (req, res) => {
  try {
    const { routeId } = req.params;
    const reports = await IncidentReport.find({ route: routeId }).sort({ timestamp: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
