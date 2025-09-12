// routes/busRoutes.js
const express = require("express");
const router = express.Router();
const { getBusesByRoute, getLatestLocation } = require("../controllers/busController");

router.get("/route/:routeId", getBusesByRoute);
router.get("/:busId/location", getLatestLocation);

module.exports = router;
