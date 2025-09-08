const Bus = require('../models/Bus');
const BusLocation = require('../models/BusLocation');

// GET /api/buses
exports.list = async (_req, res, next) => {
  try {
    const buses = await Bus.find().select('-__v').lean();
    res.json({ buses });
  } catch (err) {
    next(err);
  }
};

// GET /api/buses/:id
exports.getById = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.params.id).populate('route', 'name code').lean();
    if (!bus) return res.status(404).json({ message: 'Bus not found' });
    res.json({ bus });
  } catch (err) {
    next(err);
  }
};

// GET /api/buses/:id/trace?sinceMs=<epoch>&limit=200
exports.getTrace = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sinceMs = Number(req.query.sinceMs) || Date.now() - 60 * 60 * 1000; // default 1h
    const limit = Math.min(Number(req.query.limit) || 200, 2000);

    const points = await BusLocation.find({
      bus: id,
      ts: { $gte: new Date(sinceMs) }
    })
      .sort({ ts: 1 })
      .limit(limit)
      .lean();

    res.json({ points });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/buses/:id (e.g., reassign route, toggle active)
exports.update = async (req, res, next) => {
  try {
    const { route, active, capacity } = req.body;
    const bus = await Bus.findByIdAndUpdate(
      req.params.id,
      { $set: { ...(route && { route }), ...(active != null && { active }), ...(capacity && { capacity }) } },
      { new: true }
    );
    if (!bus) return res.status(404).json({ message: 'Bus not found' });
    res.json({ bus });
  } catch (err) {
    next(err);
  }
};
