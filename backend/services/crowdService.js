// services/crowdService.js
// Lightweight crowd estimate helpers (no ML).
const CrowdEstimate = require('../models/CrowdEstimate');

/**
 * Record a crowd report (driver/user)
 * @param {{busId, tripId?, level: 'LOW'|'MED'|'HIGH', source?: 'DRIVER'|'USER'|'ML', confidence?: number}} payload
 */
async function reportCrowd(payload) {
  const doc = await CrowdEstimate.create({
    busId: payload.busId,
    tripId: payload.tripId,
    ts: new Date(),
    level: payload.level,
    source: payload.source || 'USER',
    confidence: Math.max(0, Math.min(1, payload.confidence ?? 0.6))
  });
  return doc.toObject();
}

/**
 * Get recent crowd level for a bus (recency-weighted)
 * @param {string} busId
 * @param {number} lookbackMinutes
 */
async function getCrowdForBus(busId, lookbackMinutes = 30) {
  const since = new Date(Date.now() - lookbackMinutes * 60 * 1000);
  const rows = await CrowdEstimate.find({ busId, ts: { $gte: since } })
    .sort({ ts: -1 })
    .limit(50)
    .lean();

  if (!rows.length) return { level: null, confidence: 0 };

  // Recency weighting: most recent gets heavier weight
  let score = 0, weightSum = 0;
  rows.forEach((r, idx) => {
    const w = (rows.length - idx); // simple linear weight
    const lv = r.level === 'LOW' ? 0 : r.level === 'MED' ? 0.5 : 1;
    score += lv * w * (r.confidence ?? 0.6);
    weightSum += w;
  });

  const avg = weightSum ? score / weightSum : 0;
  const level = avg < 0.33 ? 'LOW' : avg < 0.66 ? 'MED' : 'HIGH';
  return { level, confidence: Math.min(1, 0.5 + avg * 0.5) };
}

module.exports = { reportCrowd, getCrowdForBus };
