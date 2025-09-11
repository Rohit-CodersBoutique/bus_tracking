// utils/constants.js
// A few shared constants. Extend as needed.

const ROLES = Object.freeze({
    USER: 'user',
    DRIVER: 'driver',
    ADMIN: 'admin'
  });
  
  const DEFAULTS = Object.freeze({
    NEARBY_STOP_RADIUS_M: 800,
    MAX_NEARBY_STOPS: 30
  });
  
  const WS_TOPICS = Object.freeze({
    CITY: (id) => `city:${id}`,
    ROUTE: (id) => `route:${id}`,
    STOP: (id) => `stop:${id}`
  });
  
  module.exports = { ROLES, DEFAULTS, WS_TOPICS };
  