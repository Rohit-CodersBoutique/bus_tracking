// backend/middlewares/authMiddleware.js
require('dotenv').config();
const jwt = require('jsonwebtoken');

module.exports = function authMiddleware(req, res, next) {
  // 1) Allow bypass in development/testing
  if (String(process.env.DISABLE_AUTH).toLowerCase() === 'true') {
    return next();
  }

  // 2) Accept valid API key
  const apiKey = req.headers['x-api-key'];
  if (apiKey && process.env.API_KEY && apiKey === process.env.API_KEY) {
    // optionally attach minimal service identity
    req.user = { type: 'service', apiKeyProvided: true };
    return next();
  }

  // 3) Accept Bearer JWT
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader) {
    return res.status(401).json({ message: 'unauthorized (provide x-api-key, Authorization: Bearer <token>, or set DISABLE_AUTH=true)' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'invalid auth header (expected: Authorization: Bearer <token>)' });
  }

  const token = parts[1];
  try {
    const secret = process.env.JWT_SECRET || 'shh';
    const payload = jwt.verify(token, secret);
    // attach payload (commonly { id, role, ... })
    req.user = payload;
    return next();
  } catch (err) {
    console.warn('authMiddleware: token verify failed:', err && err.message ? err.message : err);
    return res.status(401).json({ message: 'invalid token' });
  }
};
