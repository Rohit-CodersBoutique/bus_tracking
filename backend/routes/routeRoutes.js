const { Router } = require('express');
const routeController = require('../controllers/routeController');
const { verifyJWT, requireRole } = require('../middlewares/authMiddleware');

const router = Router();

// Public read
router.get('/', routeController.list);
router.get('/:id', routeController.getById);

// Admin create (for ops dashboard tools)
router.post('/',
  verifyJWT,
  requireRole('admin'),
  routeController.create
);

module.exports = router;
