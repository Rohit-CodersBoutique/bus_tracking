// tests/eta.test.js
// Mock Mapbox client so we don't hit the network.
jest.mock('../../services/mapboxClient', () => ({
    matrix: jest.fn(async (origins, destinations) => {
      const durations = origins.map(() => [180]);  // 3 minutes for all
      const distances = origins.map(() => [1000]); // 1 km
      return { durations, distances };
    }),
    matchTrace: jest.fn(async () => ({ matchings: [], tracepoints: [] }))
  }));
  
  const request = require('supertest');
  const { createApp } = require('./helpers/createApp');
  const { seedRouteWithStops, seedBus } = require('./helpers/seed');
  
  let app;
  beforeAll(() => { app = createApp(); });
  
  describe('ETA', () => {
    test('returns ETAs for a stop', async () => {
      const { route, stops } = await seedRouteWithStops();
      await seedBus(route);
  
      const stopId = String(stops[0]._id);
      const res = await request(app)
        .get(`/api/stops/${stopId}/eta`)
        .query({ routeId: String(route._id) })
        .expect(200);
  
      expect(Array.isArray(res.body.etas)).toBe(true);
      if (res.body.etas.length) {
        const eta = res.body.etas[0];
        expect(eta).toHaveProperty('busId');
        expect(eta).toHaveProperty('etaSec');
        expect(eta.source).toBe('RULE'); // per current etaService
      }
    });
  });
  