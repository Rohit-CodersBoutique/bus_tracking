// middlewares/errorHandler.js
const logger = require('../config/logger');

// Final error handler (must be last app.use)
module.exports = (err, req, res, _next) => {
  const status =
    err.status ||
    err.statusCode ||
    (err.name === 'ValidationError' ? 400 : 500);

  const payload = {
    message: err.message || 'Internal Server Error',
    // Include details only in non-production
    ...(process.env.NODE_ENV !== 'production' && {
      stack: err.stack,
      details: err.details || err.errors
    })
  };

  // Log meaningful info
  logger.error(
    {
      url: req.originalUrl,
      method: req.method,
      status,
      err: err.message,
      ip: req.ip
    },
    'request error'
  );

  res.status(status).json(payload);
};
