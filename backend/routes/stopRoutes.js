const { Router } = require('express');
const stopController = require('../controllers/stopController');

const router = Router();

// Nearby stops by lat/lon (public)
router.get('/near', stopController.nearby);

// Stop details (public)
router.get('/:id', stopController.getById);

// ETAs for a stop (optionally filtered by routeId) (public)
router.get('/:id/eta', stopController.getETAs);

// Schedule for a stop (buses arriving at this stop)
router.get('/:id/schedule', stopController.getSchedule);

module.exports = router;
