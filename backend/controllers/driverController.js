// controllers/driverController.js
const BusLocation = require("../models/BusLocation");
const Bus = require("../models/Bus");

exports.updateLocation = async (req, res) => {
  try {
    let { busId, lat, lon, speed, heading, ts } = req.body;

    if (!busId || lat == null || lon == null) {
      return res.status(400).json({ message: "busId, lat and lon are required" });
    }

    // coerce to numbers if strings were passed
    lat = typeof lat === "number" ? lat : parseFloat(lat);
    lon = typeof lon === "number" ? lon : parseFloat(lon);
    speed = speed == null ? undefined : (typeof speed === "number" ? speed : parseFloat(speed));
    heading = heading == null ? undefined : (typeof heading === "number" ? heading : parseFloat(heading));

    if (Number.isNaN(lat) || Number.isNaN(lon) || (speed != null && Number.isNaN(speed)) || (heading != null && Number.isNaN(heading))) {
      return res.status(400).json({ message: "lat, lon, speed and heading (if provided) must be numbers" });
    }

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: "Bus not found" });

    const location = new BusLocation({
      bus: busId,
      lat,
      lon,
      speed,
      heading,
      ts: ts ? new Date(ts) : undefined
    });

    await location.save();

    // Push to socket (optional later). Prefer req.io (your original) then fallback to app-level io.
    const payload = { busId, lat, lon, speed, heading, ts: location.ts ? location.ts.getTime() : Date.now() };
    try {
      if (req.io && typeof req.io.emit === "function") {
        req.io.emit("busLocationUpdate", payload);
      } else {
        const io = req.app && req.app.get && req.app.get("io");
        if (io && typeof io.emit === "function") {
          io.emit("busLocationUpdate", payload);
        }
      }
    } catch (e) {
      // don't fail the request if broadcasting fails
      console.warn("Broadcast failed:", e && e.message ? e.message : e);
    }

    res.json({ success: true, location });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
