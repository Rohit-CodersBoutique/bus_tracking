// middlewares/authMiddleware.js
const jwt = require("jsonwebtoken");

/**
 * Authentication Middleware
 * Verifies JWT token from Authorization header
 * Adds `req.user` with decoded payload if valid
 */
module.exports = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach user data
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};
