// utils/tokenUtils.js
// Central helpers to issue/verify JWTs.

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Issue a signed JWT for a user.
 * payload fields: sub, role, name
 */
function signUserToken({ userId, role, name }) {
  return jwt.sign(
    { sub: String(userId), role: role || 'user', name: name || '' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Verify a token; throws if invalid.
 */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { signUserToken, verifyToken };
