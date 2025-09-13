// routes/aiRoutes.js
const express = require('express');
const router = express.Router();

// If Node < 18, project should install node-fetch@2 and this will use it.
// If Node >= 18, global fetch is available and this require is harmless if node-fetch not installed.
let fetchFn;       
try {
  // prefer native fetch if present
  if (typeof fetch === 'function') {
    fetchFn = fetch;
  } else {
    fetchFn = require('node-fetch');
  }
} catch (e) {
  // fallback - require might fail if not installed and no native fetch; we'll throw at runtime
  fetchFn = null;
}

const { aiClient } = require('../services/aiClient');

router.get('/status', async (req, res) => {
  try {
    if (!fetchFn) throw new Error('fetch is not available. Install node-fetch or use Node >= 18');
    const r = await fetchFn(`${process.env.AI_BASE_URL || 'http://127.0.0.1:5002'}/status`);
    const json = await r.json();
    res.json(json);
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
});

// POST: AI ETA prediction
router.post('/predict-eta', async (req, res) => {
  try {
    const result = await aiClient.predictETA(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'ETA prediction failed', detail: String(e.message || e) });
  }
});

// POST: AI anomaly detection
router.post('/predict-anomaly', async (req, res) => {
  try {
    const result = await aiClient.anomaly(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'Anomaly prediction failed', detail: String(e.message || e) });
  }
});

// POST: AI safety prediction
router.post('/predict-safety', async (req, res) => {
  try {
    const result = await aiClient.safety(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'Safety prediction failed', detail: String(e.message || e) });
  }
});

// POST: AI peak hour prediction
router.post('/predict-peak', async (req, res) => {
  try {
    const result = await aiClient.peak(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'Peak prediction failed', detail: String(e.message || e) });
  }
});

// POST: AI recommendations
router.post('/recommend', async (req, res) => {
  try {
    const result = await aiClient.recommend(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'Recommendation failed', detail: String(e.message || e) });
  }
});

// POST: AI comprehensive inference
router.post('/infer', async (req, res) => {
  try {
    const result = await aiClient.inferAll(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'AI/Infer failed', detail: String(e.message || e) });
  }
});

module.exports = router;
