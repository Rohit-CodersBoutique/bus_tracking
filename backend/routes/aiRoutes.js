// FILE: routes/aiRoutes.js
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

router.post('/predict-eta', async (req, res) => {
  try {
    const result = await aiClient.predictETA(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'AI/ETA failed', detail: String(e.message || e) });
  }
});

router.post('/predict-anomaly', async (req, res) => {
  try {
    const result = await aiClient.anomaly(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'AI/Anomaly failed', detail: String(e.message || e) });
  }
});

router.post('/infer', async (req, res) => {
  try {
    const result = await aiClient.inferAll(req.body);
    res.json(result);
  } catch (e) {
    res.status(502).json({ error: 'AI/Infer failed', detail: String(e.message || e) });
  }
});

module.exports = router;

