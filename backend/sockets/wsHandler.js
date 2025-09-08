// sockets/wsHandler.js
// Public namespace: commuters subscribe to rooms and receive updates.
function registerPublicNamespace(io) {
    const nsp = io.of('/public');
  
    nsp.on('connection', (socket) => {
      // Client can subscribe to route/stop/city rooms for targeted updates
      socket.on('subscribe', (payload) => {
        try {
          const { type, id } = payload || {};
          if (!type || !id) return;
          const room = `${type}:${id}`;
          socket.join(room);
          socket.emit('subscribed', { room });
        } catch { /* noop */ }
      });
  
      socket.on('unsubscribe', (payload) => {
        try {
          const { type, id } = payload || {};
          if (!type || !id) return;
          const room = `${type}:${id}`;
          socket.leave(room);
          socket.emit('unsubscribed', { room });
        } catch { /* noop */ }
      });
  
      // Optional ping-pong for connection health
      socket.on('ping', () => socket.emit('pong', { t: Date.now() }));
    });
  }
  
  module.exports = { registerPublicNamespace };
  