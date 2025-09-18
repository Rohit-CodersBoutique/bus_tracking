// backend/sockets/driverSocket.js
// Driver namespace: JWT-auth'd drivers send GPS updates.
// We persist lastKnown + a time-series point, and broadcast compact updates.
const jwt = require('jsonwebtoken');
const Bus = require('../models/Bus');
const BusLocation = require('../models/BusLocation');
const { updateLocation } = require('../validators/driverSchemas');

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
      // Validate payload using Joi schema (server-side socket validation)
      const { error, value } = updateLocation.validate(msg, { abortEarly: false, stripUnknown: true });

      if (error) {
        // return structured validation error to the driver client
        const details = error.details?.map(d => d.message) || [error.message];
        return socket.emit('gps:error', { message: 'invalid payload', details });
      }

      // 'value' is the sanitized, typed payload
      const payload = value;

      try {
        const { busId, lat, lon, speed, heading, ts: incomingTs, city, routeId, nextStopId } = payload;

        // ts: use provided date or now
        const ts = incomingTs ? new Date(incomingTs) : new Date();

        // Persist point (time series)
        await BusLocation.create({
          bus: busId,
          ts,
          lat,
          lon,
          speed,
          heading,
          loc: { type: 'Point', coordinates: [lon, lat] }
        });

        // Update lastKnown on bus (quick read path)
        await Bus.findByIdAndUpdate(busId, {
          $set: {
            'lastKnown.ts': ts,
            'lastKnown.lat': lat,
            'lastKnown.lon': lon,
            'lastKnown.speed': speed,
            'lastKnown.heading': heading
          }
        }).exec();

        // Broadcast compact update to public rooms
        const update = {
          id: String(busId),
          lat,
          lon,
          ts: ts.getTime(),
          spd: speed,
          hdg: heading
        };

        // If client provided scoping hints, target those rooms; also emit to namespace
        if (city) io.of('/public').to(`city:${city}`).emit('bus:update', update);
        if (routeId) io.of('/public').to(`route:${routeId}`).emit('bus:update', update);
        if (nextStopId) io.of('/public').to(`stop:${nextStopId}`).emit('bus:update', update);

        io.of('/public').emit('bus:update', update);
      } catch (e) {
        // Avoid crashing socket; log minimal
        console.warn('[driverSocket] gps handler error:', e.message || e);
      }
    });
  });
}

module.exports = { registerDriverNamespace };
