// controllers/busController.js
const Bus = require("../models/Bus");
const BusLocation = require("../models/BusLocation");
const { getETA } = require("../services/etaService");
const { getCrowd } = require("../services/crowdService");
const { haversine, estimateETA } = require("../utils/geoUtils");

/**
 * Get all buses in a route
 */
exports.getBusesByRoute = async (req, res) => {
  try {
    const { routeId } = req.params;
    const buses = await Bus.find({ route: routeId, active: true }).populate("route");
    res.json(buses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get latest bus location
 */
exports.getLatestLocation = async (req, res) => {
  try {
    const { busId } = req.params;
    const location = await BusLocation.findOne({ bus: busId }).sort({ timestamp: -1 });
    if (!location) return res.status(404).json({ message: "No location data" });
    res.json(location);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get ETA for bus to a stop (uses Mapbox with fallback)
 */
exports.getETAForBus = async (req, res) => {
  try {
    const { busId } = req.params;
    const { stopLat, stopLon } = req.query;

    if (!stopLat || !stopLon) {
      return res.status(400).json({ message: "stopLat and stopLon are required" });
    }

    const sLat = parseFloat(stopLat);
    const sLon = parseFloat(stopLon);
    if (Number.isNaN(sLat) || Number.isNaN(sLon)) {
      return res.status(400).json({ message: "stopLat and stopLon must be valid numbers" });
    }

    const busLocation = await BusLocation.findOne({ bus: busId }).sort({ timestamp: -1 });
    if (!busLocation) return res.status(404).json({ message: "No bus location" });

    // First try Mapbox (service may return { distance, duration } or similar)
    let eta = { distance: null, duration: -1 };
    try {
      eta = await getETA(
        { lat: busLocation.lat, lon: busLocation.lon },
        { lat: sLat, lon: sLon }
      );
      // normalize if service returns body wrapper
      if (eta && eta.body) {
        eta = { distance: eta.body.distance ?? eta.body.dist, duration: eta.body.duration ?? eta.body.durationSec ?? -1 };
      }
    } catch (e) {
      // keep eta as fallback marker
      console.warn("getETA failed:", e && e.message ? e.message : e);
    }

    // If Mapbox (or service) failed, fallback to Haversine
    if (!eta || eta.duration == null || eta.duration === -1) {
      const distance = haversine(busLocation.lat, busLocation.lon, sLat, sLon);
      const fallbackETA = estimateETA(distance, busLocation.speed || 8);
      eta = { distance, duration: fallbackETA };
    }

    res.json({
      busId,
      eta_seconds: eta.duration,
      distance_m: eta.distance,
      crowd: getCrowd(busId) ?? "unknown"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
