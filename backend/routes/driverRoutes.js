// FILE: routes/driverRoutes.js
const express = require("express");
const router = express.Router();
const { updateLocation } = require("../controllers/driverController");
const auth = require("../middlewares/authMiddleware");

router.post("/update-location", auth, updateLocation);

module.exports = router;
