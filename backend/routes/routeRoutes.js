const { Router } = require('express');
const routeController = require('../controllers/routeController');
const auth = require('../middlewares/authMiddleware');

const router = Router();

// Public read
router.get('/', routeController.list);
router.get('/:id', routeController.getById);

// Get stops for a specific route
router.get('/:id/stops', routeController.getRouteStops);

// Admin create (for ops dashboard tools) - simplified without role check for now
router.post('/',
  auth,
  routeController.create
);

module.exports = router;
