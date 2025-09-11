 /**
 * Centralized Error Handler Middleware
 * Catches errors from controllers and formats response
 */
module.exports = (err, req, res, next) => {
  console.error("❌ Error:", err.stack || err.message);

  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Server Error",
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined
  });
};
