const { Router } = require('express');
const driverController = require('../controllers/driverController');
const { verifyJWT, requireRole } = require('../middlewares/authMiddleware');

const router = Router();

/**
 * HTTP fallback for GPS ingest (WS is primary).
 * Only drivers should call this.
 */
router.post(
  '/gps',
  verifyJWT,
  requireRole('driver', 'admin'),
  driverController.ingestGPS
);

module.exports = router;
