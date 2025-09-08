// tests/helpers/seed.js
// Small helpers to seed Stops, Routes, Buses, Users for tests.
const User = require('../../models/User');
const Stop = require('../../models/Stop');
const Route = require('../../models/Route');
const Bus = require('../../models/Bus');
const jwt = require('jsonwebtoken');

async function seedStops(count = 3, city = 'TESTCITY') {
  const docs = [];
  for (let i = 0; i < count; i++) {
    docs.push({
      name: `Stop ${i+1}`,
      city,
      geom: { type: 'Point', coordinates: [77.0 + i * 0.001, 28.0 + i * 0.001] }
    });
  }
  return Stop.insertMany(docs);
}

async function seedRouteWithStops() {
  const stops = await seedStops(4);
  const route = await Route.create({
    name: 'Route A',
    code: 'R-A',
    city: 'TESTCITY',
    stopIds: stops.map(s => s._id)
  });
  return { route, stops };
}

async function seedBus(route) {
  return Bus.create({
    vehicleNo: 'DL-01-AB-1234',
    route: route._id,
    active: true,
    lastKnown: { lat: 28.0005, lon: 77.0005, ts: new Date() }
  });
}

async function seedUser(role = 'user') {
  const u = new User({ name: 'Test', email: `${role}@x.com`, role });
  await u.setPassword('secret123');
  await u.save();
  return u;
}

function tokenFor(user) {
  return jwt.sign({ sub: String(user._id), role: user.role, name: user.name }, process.env.JWT_SECRET || 'testsecret', { expiresIn: '1d' });
}

module.exports = { seedRouteWithStops, seedBus, seedUser, tokenFor, seedStops };
