// routes/driverRoutes.js
const express = require("express");
const router = express.Router();
const { updateLocation } = require("../controllers/driverController");
const auth = require("../middlewares/authMiddleware");

// GPS location update endpoint (for simulator and driver app)
router.post("/update-location", updateLocation);

module.exports = router;
