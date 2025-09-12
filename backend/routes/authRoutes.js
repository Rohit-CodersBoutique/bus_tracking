// /routes/aiRoutes.js
import { Router } from 'express';
import { aiClient } from '../services/aiClient.js';

const router = Router();

// Example: GET status passthrough (optional)
router.get('/status', async (req, res) => {
  try {
    const r = await fetch(`${process.env.AI_BASE_URL}/status`);
    const json = await r.json();
    res.json(json);
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
});

// POST /api/ai/predict-eta
router.post('/predict-eta', async (req, res) => {
  try {
    // Expecting: { pickup_datetime, pickup_latitude, pickup_longitude, dropoff_latitude, dropoff_longitude, passenger_count }
    const result = await aiClient.predictETA(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'AI/ETA failed', detail: String(e.message || e) });
  }
});

// POST /api/ai/predict-anomaly
router.post('/predict-anomaly', async (req, res) => {
  try {
    // Expecting: { trip_duration, distance }
    const result = await aiClient.anomaly(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'AI/Anomaly failed', detail: String(e.message || e) });
  }
});

// (add more as needed)
router.post('/infer', async (req, res) => {
  try {
    const result = await aiClient.inferAll(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'AI/Infer failed', detail: String(e.message || e) });
  }
});

export default router;