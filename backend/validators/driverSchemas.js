const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const validate = require('../middlewares/validate');
const { updateLocation } = require('../validators/driverSchemas');

router.post('/update-location', validate({ body: updateLocation }), driverController.updateLocation);

module.exports = router;
