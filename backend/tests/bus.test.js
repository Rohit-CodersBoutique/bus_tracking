// tests/bus.test.js
const request = require('supertest');
const { createApp } = require('./helpers/createApp');
const { seedRouteWithStops, seedBus, seedUser, tokenFor } = require('./helpers/seed');

let app;
beforeAll(() => { app = createApp(); });

describe('Buses', () => {
  test('list and get bus', async () => {
    const { route } = await seedRouteWithStops();
    const bus = await seedBus(route);

    const list = await request(app).get('/api/buses').expect(200);
    expect(list.body.buses.length).toBe(1);

    const one = await request(app).get(`/api/buses/${bus._id}`).expect(200);
    expect(one.body.bus.vehicleNo).toBe('DL-01-AB-1234');
    expect(one.body.bus.route).toBeTruthy();
  });

  test('update requires admin', async () => {
    const { route } = await seedRouteWithStops();
    const bus = await seedBus(route);

    const user = await seedUser('user');
    const admin = await seedUser('admin');

    // non-admin forbidden
    await request(app)
      .patch(`/api/buses/${bus._id}`)
      .set('Authorization', `Bearer ${tokenFor(user)}`)
      .send({ active: false })
      .expect(403);

    // admin can update
    const ok = await request(app)
      .patch(`/api/buses/${bus._id}`)
      .set('Authorization', `Bearer ${tokenFor(admin)}`)
      .send({ active: false })
      .expect(200);

    expect(ok.body.bus.active).toBe(false);
  });
});
