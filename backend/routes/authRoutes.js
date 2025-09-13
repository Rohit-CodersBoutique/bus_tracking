// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();

// Try to load authController if present; otherwise we'll use placeholders.
let authController;
try {
  authController = require('../controllers/authController');
} catch (e) {
  authController = null;
  console.warn('authController not found - routes will use simple placeholders');
}

// WHOAMI /me - simple health route for auth
router.get('/me', (req, res) => {
  if (req.user) return res.json({ ok: true, user: req.user });
  return res.json({ ok: true, user: null });
});

/**
 * POST /api/auth/register
 * Body expected: { name, email, phone, password }
 * If you have authController.register it will be used, otherwise a simple placeholder is returned.
 */
router.post('/register', async (req, res, next) => {
  try {
    if (authController && typeof authController.register === 'function') {
      return authController.register(req, res, next);
    }

    // Simple placeholder validation + response for local/dev testing
    const { name, email, phone, password } = req.body || {};
    const missing = [];
    if (!name) missing.push('name');
    if (!email && !phone) missing.push('email/phone');
    if (!password) missing.push('password');
    if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(', ')}` });

    // Mock created user response
    return res.status(201).json({ ok: true, user: { name, email, phone } });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Accepts either { email, password } OR { phoneOrEmail, password }.
 * Normalizes identifier into req.body.phoneOrEmail and delegates to controller if present.
 */
router.post('/login', async (req, res, next) => {
  try {
    // Accept either email or phoneOrEmail
    const { email, phoneOrEmail, password } = req.body || {};

    // Validate: need identifier + password
    if ((!email && !phoneOrEmail) || !password) {
      return res.status(400).json({ message: 'Missing fields: phoneOrEmail/email and password required' });
    }

    // Normalize so controller can rely on phoneOrEmail field
    req.body.phoneOrEmail = phoneOrEmail || email;

    // If real controller exists, call it
    if (authController && typeof authController.login === 'function') {
      return authController.login(req, res, next);
    }

    // Fallback: simple verification (not secure) for local testing
    // In a real app you'd check the DB; here we just return a test token
    return res.json({ ok: true, token: 'test-token', user: { identifier: req.body.phoneOrEmail } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
