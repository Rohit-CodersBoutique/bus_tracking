// backend/routes/telemetryRoutes.js
const express = require('express');
const { 
  handleTelemetryPost, 
  getBusById, 
  getAllBuses, 
  getLatestStates 
} = require('../controllers/telemetryController');

const router = express.Router();

// Telemetry endpoint (used by simulator)
router.post('/telemetry', (req, res) => {
  const io = req.app.get('io'); // Get io from app
  handleTelemetryPost(req, res, io);
});

// Bus routes
router.get('/buses/:bus_id', getBusById);
router.get('/buses', getAllBuses);

// Latest states
router.get('/states', getLatestStates);

// Health check
router.get('/health', (req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

module.exports = router;