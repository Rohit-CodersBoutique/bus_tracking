// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();

// Optional: aiClient (only require if you plan to call it here)
let aiClient;
try {
  ({ aiClient } = require('../services/aiClient'));
} catch (e) {
  aiClient = null;
}

// Controller (should exist)
let authController;
try {
  authController = require('../controllers/authController');
} catch (e) {
  authController = null;
  console.warn('authController not found - routes will use simple placeholders');
}

// Simple validation helpers
function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter(f => {
      const v = req.body?.[f];
      return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
    });
    if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(', ')}` });
    next();
  };
}

// Whoami
router.get('/me', (req, res) => {
  if (req.user) return res.json({ ok: true, user: req.user });
  return res.json({ ok: true, user: null });
});

// Login - uses authController.login if present, otherwise a simple mock
router.post('/login', requireFields(['email', 'password']), async (req, res) => {
  try {
    if (authController && typeof authController.login === 'function') {
      return authController.login(req, res);
    }

    // fallback: try to support phoneOrEmail as well
    const { email, password, phoneOrEmail } = req.body;
    const identifier = phoneOrEmail || email;
    if (!identifier || !password) return res.status(400).json({ message: 'identifier and password required' });

    // mocked response for local testing
    return res.json({ ok: true, token: 'test-token', user: { identifier } });
  } catch (err) {
    console.error('auth/login error', err);
    return res.status(500).json({ message: err.message || 'internal error' });
  }
});

// Register - uses authController.register if present, otherwise simple placeholder
router.post('/register', requireFields(['name', 'password', 'email']), async (req, res) => {
  try {
    if (authController && typeof authController.register === 'function') {
      return authController.register(req, res);
    }

    // fallback mocked registration
    const { name, email } = req.body;
    return res.status(201).json({ ok: true, user: { name, email } });
  } catch (err) {
    console.error('auth/register error', err);
    return res.status(500).json({ message: err.message || 'internal error' });
  }
});

// Optional: example route that uses aiClient if you want it
router.post('/eta-demo', async (req, res) => {
  try {
    if (!aiClient) return res.status(501).json({ message: 'AI client not configured' });
    const result = await aiClient.predictETA(req.body);
    res.json({ ok: true, result });
  } catch (err) {
    console.error('ai/eta-demo error', err);
    res.status(500).json({ message: err.message || 'internal error' });
  }
});

module.exports = router;
