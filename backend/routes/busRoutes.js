// routes/busRoutes.js
const express = require("express");
const router = express.Router();
const busController = require("../controllers/busController");
const { updateLocation } = require("../controllers/driverController");
const auth = require("../middlewares/authMiddleware");

// Bus management routes
router.get("/route/:routeId", busController.getBusesByRoute);
router.get("/location/:busId", busController.getLatestLocation);
router.get("/eta/:busId", busController.getETAForBus);
router.get("/active", busController.getActiveBuses);
router.get("/live", busController.getLiveBuses);
router.get("/:id", busController.getBusDetails);

// Driver location update (legacy support)
router.post("/update-location", auth, updateLocation);

module.exports = router;
