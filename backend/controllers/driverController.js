const Bus = require('../models/Bus');
const BusLocation = require('../models/BusLocation');

// POST /api/driver/gps  (HTTP fallback if WS not available)
// body: { busId, lat, lon, speed?, heading?, ts?, city?, routeId?, nextStopId? }
exports.ingestGPS = async (req, res, next) => {
  try {
    const { busId, lat, lon, speed, heading, ts } = req.body;
    if (!busId || typeof lat !== 'number' || typeof lon !== 'number') {
      return res.status(400).json({ message: 'busId, lat, lon are required' });
    }

    // persist time-series point
    const point = await BusLocation.create({
      bus: busId,
      ts: ts ? new Date(ts) : new Date(),
      lat, lon, speed, heading,
      loc: { type: 'Point', coordinates: [lon, lat] }
    });

    // update lastKnown on Bus (quick read path)
    await Bus.findByIdAndUpdate(busId, {
      $set: {
        'lastKnown.ts': point.ts,
        'lastKnown.lat': lat,
        'lastKnown.lon': lon,
        'lastKnown.speed': speed,
        'lastKnown.heading': heading
      }
    }).exec();

    // broadcast to WS (/public) if Socket.IO is mounted on app
    const io = req.app.get('io');
    if (io) {
      const update = { id: String(busId), lat, lon, ts: point.ts.getTime(), spd: speed, hdg: heading };
      io.of('/public').emit('bus:update', update);
    }

    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
};
