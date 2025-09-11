// sockets/driverSocket.js
// Driver namespace: JWT-auth'd drivers send GPS updates.
// We persist lastKnown + a time-series point, and broadcast compact updates.
const jwt = require('jsonwebtoken');
const Bus = require('../models/Bus');
const BusLocation = require('../models/BusLocation');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

function registerDriverNamespace(io) {
  const nsp = io.of('/driver');

  // Authenticate driver via JWT (role must be 'driver' or 'admin')
  nsp.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '');
      if (!token) return next(new Error('unauthorized'));

      const payload = jwt.verify(token, JWT_SECRET);
      if (!payload || !['driver', 'admin'].includes(payload.role)) {
        return next(new Error('forbidden'));
      }
      socket.user = payload;
      next();
    } catch (e) {
      next(new Error('unauthorized'));
    }
  });

  nsp.on('connection', (socket) => {
    socket.on('gps', async (msg = {}) => {
      // expected: { busId, lat, lon, speed?, heading?, ts?, city?, routeId?, nextStopId? }
      try {
        const { busId, lat, lon } = msg;
        if (!busId || typeof lat !== 'number' || typeof lon !== 'number') return;

        const ts = msg.ts ? new Date(msg.ts) : new Date();

        // Persist point (time series)
        await BusLocation.create({
          bus: busId,
          ts,
          lat,
          lon,
          speed: msg.speed,
          heading: msg.heading,
          loc: { type: 'Point', coordinates: [lon, lat] }
        });

        // Update lastKnown on bus (quick read path)
        await Bus.findByIdAndUpdate(busId, {
          $set: {
            'lastKnown.ts': ts,
            'lastKnown.lat': lat,
            'lastKnown.lon': lon,
            'lastKnown.speed': msg.speed,
            'lastKnown.heading': msg.heading
          }
        }).exec();

        // Broadcast compact update to public rooms
        const update = {
          id: String(busId),
          lat,
          lon,
          ts: ts.getTime(),
          spd: msg.speed,
          hdg: msg.heading
        };

        // If client provided scoping hints, target those rooms; also emit to namespace
        if (msg.city) io.of('/public').to(`city:${msg.city}`).emit('bus:update', update);
        if (msg.routeId) io.of('/public').to(`route:${msg.routeId}`).emit('bus:update', update);
        if (msg.nextStopId) io.of('/public').to(`stop:${msg.nextStopId}`).emit('bus:update', update);

        io.of('/public').emit('bus:update', update);
      } catch (e) {
        // Avoid crashing socket; log minimal
        console.warn('[driverSocket] gps handler error:', e.message || e);
      }
    });
  });
}

module.exports = { registerDriverNamespace };
