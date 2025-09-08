const { Router } = require('express');
const busController = require('../controllers/busController');
const { verifyJWT, requireRole } = require('../middlewares/authMiddleware');

const router = Router();

// Public read endpoints
router.get('/', busController.list);
router.get('/:id', busController.getById);
router.get('/:id/trace', busController.getTrace);

// Admin-only updates (e.g., reassign route, toggle active)
router.patch('/:id',
  verifyJWT,
  requireRole('admin'),
  busController.update
);

module.exports = router;
