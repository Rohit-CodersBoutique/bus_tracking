const mbxClient = require("@mapbox/mapbox-sdk");
const mbxDirections = require("@mapbox/mapbox-sdk/services/directions");
const { haversine, estimateETA } = require("../utils/geoUtils");

const baseClient = mbxClient({ accessToken: process.env.MAPBOX_TOKEN });
const directionsService = mbxDirections(baseClient);

/**
 * Get ETA between bus and stop using Mapbox Directions API
 * Fallback: Haversine distance + average speed
 * @param {Object} busCoords {lat, lon}
 * @param {Object} stopCoords {lat, lon}
 * @param {Number} currentSpeed bus speed (m/s)
 */
exports.getETA = async (busCoords, stopCoords, currentSpeed = 8) => {
  try {
    const response = await directionsService
      .getDirections({
        profile: "driving", // or driving-traffic
        waypoints: [
          { coordinates: [busCoords.lon, busCoords.lat] },
          { coordinates: [stopCoords.lon, stopCoords.lat] }
        ]
      })
      .send();

    const route = response.body.routes[0];
    return {
      distance: route.distance,         // meters
      duration: Math.round(route.duration) // seconds
    };
  } catch (err) {
    console.error("Mapbox ETA error:", err.message);

    // fallback with haversine
    const distance = haversine(
      busCoords.lat,
      busCoords.lon,
      stopCoords.lat,
      stopCoords.lon
    );
    const duration = estimateETA(distance, currentSpeed);

    return { distance, duration };
  }
};
