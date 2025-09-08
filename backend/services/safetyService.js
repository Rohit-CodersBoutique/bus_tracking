// services/safetyService.js
// Simple safety scoring from recent incidents.
// Later you can swap this with an ML client without changing controllers.
const IncidentReport = require('../models/IncidentReport');

/**
 * Compute a naive safety score (1 safer ←→ 0 less safe) for a route
 * based on incidents in the recent window.
 * @param {string} routeId
 * @param {number} lookbackHours
 */
async function getRouteSafetyScore(routeId, lookbackHours = 168 /* 7 days */) {
  const since = new Date(Date.now() - lookbackHours * 3600 * 1000);
  const incidents = await IncidentReport.find({ route: routeId, ts: { $gte: since } })
    .select({ kind: 1, severity: 1 })
    .lean();

  if (!incidents.length) return { score: 0.8, basis: { count: 0 } };

  // Heuristic: higher severity and safety-related kinds reduce score
  let penalty = 0;
  for (const inc of incidents) {
    const sev = Math.max(1, Math.min(5, inc.severity || 3));
    const base = inc.kind === 'crime' ? 0.12 : inc.kind === 'accident' ? 0.10 : 0.05;
    penalty += base * (sev / 5);
  }

  // Normalize and clamp: start from 0.9 and subtract penalty
  const raw = 0.9 - penalty;
  const score = Math.max(0.1, Math.min(0.95, raw));
  return { score, basis: { count: incidents.length } };
}

module.exports = { getRouteSafetyScore };
