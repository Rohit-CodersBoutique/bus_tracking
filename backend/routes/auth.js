// routes/auth.js
// Unified auth router combining both auth.js and backend/routes/authRoutes.js features.

const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto'); // optional for more entropy
const User = require('../models/User');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
const OTP_TTL_MIN = 10;

// Helper: numeric OTP
function generateOtpCode(length = 6) {
  let otp = '';
  for (let i = 0; i < length; i++) otp += Math.floor(Math.random() * 10);
  return otp;
}

// Hook point: replace with real SMS provider
function sendOtp(phone, otp) {
  console.log(`[OTP] send to ${phone}: ${otp} (valid ${OTP_TTL_MIN} min)`);
}

// Normalize user verification flag
function markPhoneVerified(user) {
  // Some models may use isPhoneVerified or isVerified
  user.isPhoneVerified = true;
  if (typeof user.isVerified !== 'undefined') user.isVerified = true;
}

// -----------------------
// Registration (email) - supports /register and /signup (backwards compatible)
// -----------------------
async function handleRegister(req, res) {
  try {
    const {
      fullName,
      email,
      phone,
      city,
      password,
      confirmPassword,
      acceptTerms,
    } = req.body;

    if (!fullName || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Please provide required fields' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    if (!acceptTerms) {
      return res.status(400).json({ message: 'You must accept the Terms of Service' });
    }

    const existingEmail = await User.findOne({ email }).lean().exec();
    if (existingEmail) return res.status(400).json({ message: 'Email already in use' });

    const existingPhone = await User.findOne({ phone }).lean().exec();
    if (existingPhone) return res.status(400).json({ message: 'Phone number already in use' });

    const user = new User({ fullName, email, phone, city, password });

    const otpCode = generateOtpCode(6);
    user.otp = {
      code: otpCode,
      expiresAt: new Date(Date.now() + OTP_TTL_MIN * 60 * 1000),
    };

    await user.save();

    sendOtp(phone, otpCode);

    return res.status(201).json({
      message: 'User created. OTP sent to phone for verification.',
      userId: user._id,
    });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
}

router.post('/register', handleRegister);
router.post('/signup', handleRegister); // backward compatibility

// -----------------------
// Verify phone (by saved OTP)
// -----------------------
router.post('/verify-phone', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) return res.status(400).json({ message: 'Missing parameters' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.otp || !user.otp.code) return res.status(400).json({ message: 'No OTP found. Request a new one.' });

    if (user.isPhoneVerified || user.isVerified) return res.status(400).json({ message: 'Phone already verified' });

    if (user.otp.expiresAt < new Date()) {
      return res.status(400).json({ message: 'OTP expired. Request a new one.' });
    }

    if (user.otp.code !== String(otp)) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    markPhoneVerified(user);
    user.otp = undefined;
    await user.save();

    return res.json({ message: 'Phone verified successfully' });
  } catch (err) {
    console.error('verify-phone error:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// -----------------------
// Resend OTP
// -----------------------
router.post('/resend-otp', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'Missing userId' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.isPhoneVerified || user.isVerified) return res.status(400).json({ message: 'Phone already verified' });

    const otpCode = generateOtpCode(6);
    user.otp = {
      code: otpCode,
      expiresAt: new Date(Date.now() + OTP_TTL_MIN * 60 * 1000),
    };
    await user.save();

    sendOtp(user.phone, otpCode);

    return res.json({ message: 'OTP resent to phone' });
  } catch (err) {
    console.error('resend-otp error:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// -----------------------
// Login (email/password) - supports /login and /signin
// -----------------------
async function handleLogin(req, res) {
  try {
    const { email, password, rememberMe } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing credentials' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

    const expiresIn = rememberMe ? '7d' : '1h';
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn });

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        city: user.city,
      },
    });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
}

router.post('/login', handleLogin);
router.post('/signin', handleLogin);

// -----------------------
// OTP demo endpoints (backward-compatible demo behavior)
// - /otp/register: logs/sends a static OTP (123456)
// - /otp/login: accepts 6-digit OTP (or "123456") and finds/creates user, returns JWT
// -----------------------
router.post('/otp/register', async (req, res) => {
  try {
    const { phone, name } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required' });

    const otp = '123456';
    console.log(`OTP request for phone: ${phone}`);
    console.log(`OTP for ${phone}: ${otp}`);

    // In demo, we do not persist anything; production should store OTP tied to user
    return res.json({ success: true, message: 'OTP sent successfully. Use 123456 for demo.' });
  } catch (err) {
    console.error('otp/register error:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

router.post('/otp/login', async (req, res) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp || String(otp).length !== 6) {
      return res.status(400).json({ success: false, message: 'Phone number and 6-digit OTP are required' });
    }

    // Demo: accept static 123456 OR accept any 6-digit OTP (for testing)
    // Replace with strict checking in production
    let user;
    try {
      user = await User.findOne({ phone }).exec();
    } catch (e) {
      user = null;
    }

    if (!user) {
      // create minimal demo user (catch save errors)
      user = new User({
        phone,
        fullName: req.body.name || 'Demo User',
        // mark verified for demo
        isPhoneVerified: true,
        password: crypto.randomBytes(16).toString('hex'), // random password (not used in OTP flow)
      });
      try {
        await user.save();
      } catch (err) {
        // fallback to a fake user object (keeps demo flow alive if DB fails)
        user = { _id: 'demo-user-id', phone, fullName: 'Demo User' };
      }
    }

    const token = jwt.sign({ userId: user._id, phone: user.phone }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.fullName,
        phone: user.phone,
      },
    });
  } catch (err) {
    console.error('otp/login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// -----------------------
// Whoami endpoint (keeps previous behavior)
// -----------------------
router.get('/me', (req, res) => {
  if (req.user) return res.json({ ok: true, user: req.user });
  return res.json({ ok: true, user: null });
});

// -----------------------
// Forgot password placeholder (keeps original placeholder)
// -----------------------
router.post('/forgot-password', async (req, res) => {
  return res.json({
    message: 'Forgot password endpoint - implement email/SMS sending',
  });
});

module.exports = router;
