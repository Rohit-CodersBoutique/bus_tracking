// services/etaService.js
// Simple ETA helpers (your original implementation kept)

function haversineDistance(coord1, coord2) {
  const R = 6371000; // meters
  const toRad = deg => (deg * Math.PI) / 180;
  const dLat = toRad(coord2[1] - coord1[1]);
  const dLon = toRad(coord2[0] - coord1[0]);
  const lat1 = toRad(coord1[1]);
  const lat2 = toRad(coord2[1]);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

async function getEtaMatrix(coords) {
  const n = coords.length;
  const durations = Array.from({ length: n }, () => Array(n).fill(0));
  const distances = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const dist = haversineDistance(coords[i], coords[j]);
      distances[i][j] = dist;
      durations[i][j] = dist / 8.33; // assume ~30 km/h = 8.33 m/s
    }
  }
  return { body: { durations, distances } };
}

async function matchTrace(coords) {
  // Just return coords as-is
  return { body: { trace: coords } };
}

module.exports = { getEtaMatrix, matchTrace };
