const IncidentReport = require('../models/IncidentReport');

// POST /api/reports
// body: { kind, description?, severity?, route?, bus?, stop?, lat?, lon?, ts? }
exports.create = async (req, res, next) => {
  try {
    const { kind, description, severity, route, bus, stop, lat, lon, ts } = req.body;
    if (!kind) return res.status(400).json({ message: 'kind is required' });

    const report = await IncidentReport.create({
      kind,
      description,
      severity,
      route,
      bus,
      stop,
      lat,
      lon,
      ts: ts ? new Date(ts) : new Date()
    });

    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/active?route=<id>&bus=<id>&kind=accident
exports.listActive = async (req, res, next) => {
  try {
    const q = { status: 'OPEN' };
    if (req.query.route) q.route = req.query.route;
    if (req.query.bus) q.bus = req.query.bus;
    if (req.query.kind) q.kind = req.query.kind;

    const reports = await IncidentReport.find(q).sort({ ts: -1 }).limit(100).lean();
    res.json({ reports });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/reports/:id/status { status: 'ACK' | 'RESOLVED' }
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['OPEN', 'ACK', 'RESOLVED'].includes(status)) {
      return res.status(400).json({ message: 'invalid status' });
    }
    const report = await IncidentReport.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json({ report });
  } catch (err) {
    next(err);
  }
};
