// utils/geoUtils.js
// Small, dependency-free geospatial helpers.
// All angles in degrees; distances in meters unless noted.

const R_EARTH_M = 6371000; // mean Earth radius (m)

/**
 * Haversine distance between two WGS84 points (lat/lon in degrees).
 */
function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R_EARTH_M * c;
}

/**
 * Initial bearing from A to B in degrees (0..360).
 */
function bearing(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const λ1 = toRad(lon1);
  const λ2 = toRad(lon2);
  const y = Math.sin(λ2 - λ1) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(λ2 - λ1);
  const θ = Math.atan2(y, x);
  const deg = (toDeg(θ) + 360) % 360;
  return deg;
}

/**
 * Bounding box around a point for a given radius (meters).
 * Returns { minLat, minLon, maxLat, maxLon }
 */
function bboxFromPoint(lat, lon, radiusM) {
  const dLat = (radiusM / R_EARTH_M) * (180 / Math.PI);
  const dLon =
    (radiusM / (R_EARTH_M * Math.cos((lat * Math.PI) / 180))) *
    (180 / Math.PI);
  return {
    minLat: lat - dLat,
    maxLat: lat + dLat,
    minLon: lon - dLon,
    maxLon: lon + dLon
  };
}

/**
 * Quick radius check (Haversine threshold).
 */
function withinRadius(lat1, lon1, lat2, lon2, radiusM) {
  return haversine(lat1, lon1, lat2, lon2) <= radiusM;
}

module.exports = { haversine, bearing, bboxFromPoint, withinRadius, R_EARTH_M };
