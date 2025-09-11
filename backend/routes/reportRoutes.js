// routes/reportRoutes.js
const express = require("express");
const router = express.Router();
const { createReport, getReportsByRoute } = require("../controllers/reportController");

router.post("/", createReport);
router.get("/:routeId", getReportsByRoute);

module.exports = router;
