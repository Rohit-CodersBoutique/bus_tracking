// backend/controllers/driverController.js
const BusLocation = require('../models/BusLocation');
const Bus = require('../models/Bus');
const { computeETAUsingAI } = require('../services/etaServices');

exports.updateLocation = async (req, res) => {
  try {
    console.log("Received location update:", JSON.stringify(req.body, null, 2));
    
    let { busId, lat, lon, speed, heading, ts, dropLat, dropLon, passengerId } = req.body;

    if (!busId || lat == null || lon == null) {
      console.log("Missing required fields:", { busId, lat, lon });
      return res.status(400).json({ message: "busId, lat and lon are required" });
    }

    // normalize and validate numeric inputs
    lat = Number(lat);
    lon = Number(lon);
    speed = speed == null ? undefined : Number(speed);
    heading = heading == null ? undefined : Number(heading);

    if (Number.isNaN(lat) || Number.isNaN(lon) || (speed != null && Number.isNaN(speed)) || (heading != null && Number.isNaN(heading))) {
      console.log("Invalid numeric values:", { lat, lon, speed, heading });
      return res.status(400).json({ message: "lat, lon, speed and heading (if provided) must be numbers" });
    }

    console.log("Looking for bus with ID:", busId);
    const bus = await Bus.findById(busId);
    if (!bus) {
      console.log("Bus not found for ID:", busId);
      return res.status(404).json({ message: "Bus not found" });
    }

    console.log("Saving location for bus:", busId);

    // Save location
    const location = new BusLocation({
      bus: busId,
      lat,
      lon,
      speed,
      heading,
      ts: ts ? new Date(ts) : undefined,
      loc: {
        type: 'Point',
        coordinates: [lon, lat] // GeoJSON format: [longitude, latitude]
      }
    });
    await location.save();

    // Build payload to broadcast
    const payload = {
      busId,
      lat,
      lon,
      speed,
      heading,
      ts: location.ts ? location.ts.getTime() : Date.now()
    };

    // Optionally compute ETA (if drop provided or bus has stops)
    let eta = null;
    try {
      if (dropLat != null && dropLon != null) {
        const dl = [Number(dropLon), Number(dropLat)];
        const pl = [Number(lon), Number(lat)]; // lng, lat
        eta = await computeETAUsingAI(pl, dl, 1);
        payload.eta = eta;
      } else if (Array.isArray(bus.stops) && bus.stops.length) {
        const idx = typeof bus.currentStopIndex === 'number' ? bus.currentStopIndex : 0;
        const nextIdx = Math.min(idx + 1, bus.stops.length - 1);
        const nextStop = bus.stops[nextIdx];
        if (nextStop && typeof nextStop.lon === 'number' && typeof nextStop.lat === 'number') {
          const pl = [Number(lon), Number(lat)];
          const dl = [nextStop.lon, nextStop.lat];
          eta = await computeETAUsingAI(pl, dl, 1);
          payload.nextStopId = nextStop._id || nextIdx;
          payload.eta = eta;
        }
      }
    } catch (e) {
      console.warn('ETA compute failed:', e && e.message ? e.message : e);
    }

    // Broadcast over Socket.IO
    try {
      const io = req.io || (req.app && req.app.get && req.app.get('io'));
      if (io && typeof io.emit === 'function') {
        io.emit('busLocationUpdate', payload);

        // Optionally target a passenger room if provided
        if (passengerId && payload.eta) {
          io.to(`passenger:${passengerId}`).emit('eta:update', { busId, ...payload.eta });
        }
      } else {
        console.warn('No io instance available to emit busLocationUpdate');
      }
    } catch (e) {
      console.warn('Broadcast failed:', e && e.message ? e.message : e);
    }

    // Respond to the HTTP caller
    res.json({ success: true, location, eta });
  } catch (err) {
    console.error("Error in updateLocation:", err);
    res.status(500).json({ error: err.message });
  }
};
