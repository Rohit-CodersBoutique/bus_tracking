// services/etaService.js
// ETA computation using Mapbox Matrix + simple blending (no ML for now).
const { matrix } = require('./mapboxClient');
const Stop = require('../models/Stop');
const Bus = require('../models/Bus');
const BusLocation = require('../models/BusLocation');

/**
 * Get ETAs for a stop (optionally filtered by route)
 * @param {string} stopId
 * @param {string} [routeId]
 * @returns {Promise<Array<{busId, etaSec, distanceM, source, confidence}>>}
 */
async function getETAsForStop(stopId, routeId) {
  const stop = await Stop.findById(stopId).lean();
  if (!stop?.geom?.coordinates) return [];

  // 1) Find active buses near this stop / on this route
  const busQuery = { active: true };
  if (routeId) busQuery.route = routeId;
  const candidates = await Bus.find(busQuery, { _id: 1, lastKnown: 1 })
    .limit(50)
    .lean();

  if (!candidates.length) return [];

  // Fill missing lastKnown by looking up latest BusLocation
  const busesWithCoords = [];
  for (const b of candidates) {
    let lat = b?.lastKnown?.lat;
    let lon = b?.lastKnown?.lon;

    if (typeof lat !== 'number' || typeof lon !== 'number') {
      const lastPoint = await BusLocation
        .findOne({ bus: b._id })
        .sort({ ts: -1 })
        .select({ lat: 1, lon: 1 })
        .lean();
      if (lastPoint) {
        lat = lastPoint.lat;
        lon = lastPoint.lon;
      }
    }
    if (typeof lat === 'number' && typeof lon === 'number') {
      busesWithCoords.push({ _id: b._id, lat, lon });
    }
  }

  if (!busesWithCoords.length) return [];

  const origins = busesWithCoords.map(b => [b.lon, b.lat]);
  const destinations = [[stop.geom.coordinates[0], stop.geom.coordinates[1]]];

  // 2) Mapbox Matrix for rule-based ETA
  let data;
  try {
    data = await matrix(origins, destinations, 'driving');
  } catch (e) {
    console.warn('[eta] matrix error:', e.message || e);
    return [];
  }

  // 3) Build response (Rule-based only for now; ML can be added later)
  const out = [];
  for (let i = 0; i < busesWithCoords.length; i++) {
    const d = data?.durations?.[i]?.[0];
    const dist = data?.distances?.[i]?.[0];

    if (d == null || !Number.isFinite(d)) continue;

    out.push({
      busId: busesWithCoords[i]._id,
      etaSec: Math.max(0, Math.round(d)),             // seconds
      distanceM: Number.isFinite(dist) ? Math.round(dist) : undefined,
      source: 'RULE',
      confidence: 0.6
    });
  }

  // 4) Sort soonest first, cap to few results
  return out.sort((a, b) => a.etaSec - b.etaSec).slice(0, 6);
}

module.exports = { getETAsForStop };
