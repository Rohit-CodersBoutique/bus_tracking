// controllers/driverController.js
const BusLocation = require("../models/BusLocation");
const Bus = require("../models/Bus");
const { computeETAUsingAI } = require("../services/etaServices"); // <— add this

exports.updateLocation = async (req, res) => {
  try {
    let { busId, lat, lon, speed, heading, ts, dropLat, dropLon, passengerId } = req.body;

    if (!busId || lat == null || lon == null) {
      return res.status(400).json({ message: "busId, lat and lon are required" });
    }

    lat = typeof lat === "number" ? lat : parseFloat(lat);
    lon = typeof lon === "number" ? lon : parseFloat(lon);
    speed = speed == null ? undefined : (typeof speed === "number" ? speed : parseFloat(speed));
    heading = heading == null ? undefined : (typeof heading === "number" ? heading : parseFloat(heading));

    if (Number.isNaN(lat) || Number.isNaN(lon) || (speed != null && Number.isNaN(speed)) || (heading != null && Number.isNaN(heading))) {
      return res.status(400).json({ message: "lat, lon, speed and heading (if provided) must be numbers" });
    }

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: "Bus not found" });

    // --- Save location ---
    const location = new BusLocation({
      bus: busId,
      lat,
      lon,
      speed,
      heading,
      ts: ts ? new Date(ts) : undefined
    });
    await location.save();

    // --- Build broadcast payload ---
    const payload = { busId, lat, lon, speed, heading, ts: location.ts ? location.ts.getTime() : Date.now() };

    // --- OPTIONAL: compute ETA using Flask if a drop is provided (or infer next stop) ---
    let eta = null;

    // If client provided explicit drop coords, use them
    if (dropLat != null && dropLon != null) {
      const dl = [Number(dropLon), Number(dropLat)];
      const pl = [lon, lat]; // current bus position (lng, lat)
      try {
        eta = await computeETAUsingAI(pl, dl, 1);
        payload.eta = eta; // attach to broadcast
      } catch (e) {
        console.warn("ETA compute failed:", e.message || e);
      }
    } else if (Array.isArray(bus.stops) && bus.stops.length) {
      // Example: if your Bus model has stops like [{lon,lat}, ...] and currentStopIndex
      const idx = typeof bus.currentStopIndex === "number" ? bus.currentStopIndex : 0;
      const nextIdx = Math.min(idx + 1, bus.stops.length - 1);
      const nextStop = bus.stops[nextIdx];
      if (nextStop && typeof nextStop.lon === "number" && typeof nextStop.lat === "number") {
        try {
          const pl = [lon, lat];
          const dl = [nextStop.lon, nextStop.lat];
          eta = await computeETAUsingAI(pl, dl, 1);
          payload.nextStopId = nextStop._id || nextIdx;
          payload.eta = eta;
        } catch (e) {
          console.warn("ETA compute failed (nextStop):", e.message || e);
        }
      }
    }

    // --- Broadcast over socket.io ---
    try {
      if (req.io && typeof req.io.emit === "function") {
        req.io.emit("busLocationUpdate", payload);
      } else {
        const io = req.app && req.app.get && req.app.get("io");
        if (io && typeof io.emit === "function") {
          io.emit("busLocationUpdate", payload);
          // Optionally target a passenger room if provided
          if (passengerId && payload.eta) {
            io.to(`passenger:${passengerId}`).emit("eta:update", { busId, ...payload.eta });
          }
        }
      }
    } catch (e) {
      console.warn("Broadcast failed:", e && e.message ? e.message : e);
    }

    // --- Respond to HTTP caller ---
    res.json({ success: true, location, eta });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};