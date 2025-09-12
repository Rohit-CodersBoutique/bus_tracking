/**
 * Crowd Estimation Service
 * Uses exponential moving average for smoothing
 */
let crowdCache = {}; // { busId: { smoothed } }

exports.updateCrowd = (busId, occupancy) => {
  const alpha = 0.6; // smoothing factor
  if (!crowdCache[busId]) {
    crowdCache[busId] = { smoothed: occupancy };
  } else {
    crowdCache[busId].smoothed =
      alpha * occupancy + (1 - alpha) * crowdCache[busId].smoothed;
  }
  return crowdCache[busId].smoothed;
};

exports.getCrowd = (busId) => {
  return crowdCache[busId] ? crowdCache[busId].smoothed : null;
};
