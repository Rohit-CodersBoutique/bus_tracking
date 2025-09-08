const { Router } = require('express');
const reportController = require('../controllers/reportController');
const { verifyJWT, requireRole } = require('../middlewares/authMiddleware');

const router = Router();

/**
 * Create an incident report.
 * You can leave it public OR require auth (uncomment verifyJWT).
 */
router.post('/',
  // verifyJWT,                    // enable if you want only logged-in users to report
  reportController.create
);

// List active/open reports (public for now)
router.get('/active', reportController.listActive);

// Update status (admin only). If you introduce 'dispatcher' role, add it here.
router.patch('/:id/status',
  verifyJWT,
  requireRole('admin'),
  reportController.updateStatus
);

module.exports = router;
