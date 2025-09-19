// backend/routes/auth.js
const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const twilio = require('twilio');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
const OTP_TTL_MIN = 10;

// Twilio client
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;
const TWILIO_FROM = process.env.TWILIO_FROM;

// Helper: numeric OTP
function generateOtpCode(length = 6) {
  let otp = '';
  for (let i = 0; i < length; i++) otp += Math.floor(Math.random() * 10);
  return otp;
}

// send OTP via Twilio (fallback to console.log)
function sendOtp(phone, otp) {
  if (twilioClient && TWILIO_FROM) {
    twilioClient.messages
      .create({
        body: `Your OTP is ${otp}`,
        from: TWILIO_FROM,
        to: phone.startsWith('+') ? phone : `+91${phone}`,
      })
      .then(msg => console.log('Twilio message SID:', msg.sid))
      .catch(err => console.error('Twilio send error:', err));
  } else {
    console.log(`[OTP] send to ${phone}: ${otp} (valid ${OTP_TTL_MIN} min)`);
  }
}

// mark verified
function markPhoneVerified(user) {
  user.isPhoneVerified = true;
  if (typeof user.isVerified !== 'undefined') user.isVerified = true;
}

// -----------------------
// Register (with OTP)
// -----------------------
router.post('/register', async (req, res) => {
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
});

// -----------------------
// Verify phone
// -----------------------
router.post('/verify-phone', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) return res.status(400).json({ message: 'Missing parameters' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.otp || !user.otp.code) return res.status(400).json({ message: 'No OTP found. Request a new one.' });
    if (user.isPhoneVerified) return res.status(400).json({ message: 'Phone already verified' });
    if (user.otp.expiresAt < new Date()) return res.status(400).json({ message: 'OTP expired. Request a new one.' });
    if (user.otp.code !== String(otp)) return res.status(400).json({ message: 'Invalid OTP' });

    markPhoneVerified(user);
    user.otp = undefined;
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({ message: 'Phone verified successfully', token });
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
    if (user.isPhoneVerified) return res.status(400).json({ message: 'Phone already verified' });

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
// Login (email/password)
// -----------------------
router.post('/login', async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing credentials' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

    if (!user.isPhoneVerified) {
      return res.status(403).json({ message: 'Phone not verified. Please verify with OTP first.' });
    }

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
});

// -----------------------
// User management (DEV ONLY)
// -----------------------
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}, '_id fullName email phone isPhoneVerified createdAt');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/users', async (req, res) => {
  try {
    const result = await User.deleteMany({});
    res.json({ message: 'All users deleted', deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
