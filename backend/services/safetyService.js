/**
 * Safety Scoring Service
 * Simple heuristic: reduce score based on type of incidents
 * Base = 5, range = 1 to 5
 */
exports.getSafetyScore = (reports) => {
  if (!reports || reports.length === 0) return 5;

  let score = 5;
  reports.forEach((r) => {
    if (r.kind === "accident") score -= 2;
    if (r.kind === "crime") score -= 3;
    if (r.kind === "delay") score -= 1;
  });

  return Math.max(1, score);
};
