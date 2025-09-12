/**
 * Haversine formula to calculate distance between 2 lat/lon points
 * @param {Number} lat1
 * @param {Number} lon1
 * @param {Number} lat2
 * @param {Number} lon2
 * @returns distance in meters
 */
exports.haversine = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Estimate ETA in seconds given distance and speed
 * @param {Number} distance - meters
 * @param {Number} speed - meters/second (default ~8 m/s, ~30 km/h)
 */
exports.estimateETA = (distance, speed = 8) => {
  if (!distance || distance <= 0) return 0;
  if (!speed || speed <= 0) speed = 8;
  return Math.round(distance / speed);
};
