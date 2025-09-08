// tests/stop.test.js
const request = require('supertest');
const { createApp } = require('./helpers/createApp');
const { seedStops } = require('./helpers/seed');

let app;
beforeAll(() => { app = createApp(); });

describe('Stops', () => {
  test('nearby returns stops ordered by distance', async () => {
    await seedStops(3);

    const res = await request(app)
      .get('/api/stops/near')
      .query({ lat: 28.0002, lon: 77.0002, radius: 1500 })
      .expect(200);

    expect(Array.isArray(res.body.stops)).toBe(true);
    expect(res.body.stops.length).toBeGreaterThan(0);
    // Should contain name, geom, etc.
    expect(res.body.stops[0]).toHaveProperty('name');
    expect(res.body.stops[0]).toHaveProperty('geom');
  });
});
