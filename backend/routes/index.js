const express = require('express');
const router = express.Router();

// Mount individual route modules (create these if you don't have them yet)
router.use('/auth', require('./authRoutes'));        // /api/auth/...
router.use('/drivers', require('./driverRoutes'));   // /api/drivers/...
router.use('/buses', require('./busRoutes'));        // /api/buses/...
router.use('/reports', require('./reportRoutes'));   // /api/reports/...

// Optional: a simple ping for /api
router.get('/', (_req, res) => {
  res.json({ ok: true, scope: 'api' });
});

module.exports = router;
