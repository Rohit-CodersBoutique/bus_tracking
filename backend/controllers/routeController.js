const Route = require('../models/Route');
const Stop = require('../models/Stop');

// GET /api/routes
exports.list = async (_req, res, next) => {
  try {
    const routes = await Route.find({ active: true }).select('-__v').lean();
    res.json({ routes });
  } catch (err) {
    next(err);
  }
};

// GET /api/routes/:id
exports.getById = async (req, res, next) => {
  try {
    const route = await Route.findById(req.params.id).lean();
    if (!route) return res.status(404).json({ message: 'Route not found' });

    let stops = [];
    if (route.stopIds?.length) {
      stops = await Stop.find({ _id: { $in: route.stopIds } }).lean();
    }

    res.json({ route, stops });
  } catch (err) {
    next(err);
  }
};

// GET /api/routes/:id/stops
exports.getRouteStops = async (req, res, next) => {
  try {
    const route = await Route.findById(req.params.id).lean();
    if (!route) return res.status(404).json({ message: 'Route not found' });

    let stops = [];
    if (route.stopIds?.length) {
      stops = await Stop.find({ _id: { $in: route.stopIds } }).lean();
    }

    res.json({ ok: true, stops });
  } catch (err) {
    next(err);
  }
};

// POST /api/routes  (simple creator for admin tools)
exports.create = async (req, res, next) => {
  try {
    const { name, code, city, stopIds, polyline, color } = req.body;
    const route = await Route.create({ name, code, city, stopIds, polyline, color, active: true });
    res.status(201).json({ route });
  } catch (err) {
    next(err);
  }
};
