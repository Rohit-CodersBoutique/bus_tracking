const jwt = require("jsonwebtoken");

/**
 * Generate JWT token
 * @param {Object} payload - Data to encode
 * @param {String} expiresIn - Expiry time (default 7d)
 */
exports.generateToken = (payload, expiresIn = "7d") => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

/**
 * Verify JWT token
 * @param {String} token
 */
exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return null;
  }
};
