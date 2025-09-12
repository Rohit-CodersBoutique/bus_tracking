const { haversine, estimateETA } = require("../utils/geoUtils");

describe("Geo Utils", () => {
  it("should calculate haversine distance correctly", () => {
    const d = haversine(12.9716, 77.5946, 13.0827, 80.2707); // BLR → CHN
    expect(Math.round(d / 1000)).toBeCloseTo(290, -1); // ~290 km
  });

  it("should estimate ETA correctly", () => {
    const eta = estimateETA(1000, 10); // 1km at 10m/s = 100s
    expect(eta).toBe(100);
  });
});
