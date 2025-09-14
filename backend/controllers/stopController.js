const mongoose = require('mongoose');
const Stop = require('../models/Stop');
// Optional: use a service for ETA if you add Mapbox later
let getETAsForStop = null;
try {
  // if you later create services/etaServices.js, it will be used automatically
  ({ getETAsForStop } = require('../services/etaServices'));
} catch (_) { /* keep null (fallback below) */ }

// GET /api/stops/near?lat=..&lon=..&radius=..(meters)
exports.nearby = async (req, res, next) => {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    const radius = Math.min(Number(req.query.radius) || 800, 5000); // cap 5km

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return res.status(400).json({ message: 'lat & lon required' });
    }

    const stops = await Stop.find({
      geom: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lon, lat] },
          $maxDistance: radius
        }
      }
    })
      .limit(30)
      .lean();

    res.json({ stops });
  } catch (err) {
    // If $near not available (no 2dsphere), hint developer
    if (err.code === 2) {
      return res
        .status(500)
        .json({ message: 'Geo index missing on Stop.geom. Run ensureIndexes or create 2dsphere index.' });
    }
    next(err);
  }
};

// GET /api/stops/:id
exports.getById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid stop id' });
    const stop = await Stop.findById(req.params.id).lean();
    if (!stop) return res.status(404).json({ message: 'Stop not found' });
    res.json({ stop });
  } catch (err) {
    next(err);
  }
};

// GET /api/stops/:id/eta?routeId=<routeId>
exports.getETAs = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { routeId } = req.query;

    if (!getETAsForStop) {
      // light fallback if service not present
      return res.json({ etas: [], note: 'ETA service not wired yet' });
    }

    const etas = await getETAsForStop(id, routeId);
    res.json({ etas });
  } catch (err) {
    next(err);
  }
};

// GET /api/stops/:id/schedule
exports.getSchedule = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Mock schedule data for now - replace with real data from database
    const schedule = [
      { busId: 'BUS001', route: 'Route A', eta: '5 min', time: '09:30 AM' },
      { busId: 'BUS002', route: 'Route B', eta: '12 min', time: '09:45 AM' },
      { busId: 'BUS003', route: 'Route C', eta: '8 min', time: '10:00 AM' }
    ];
    
    res.json({ ok: true, schedule });
  } catch (err) {
    next(err);
  }
};
