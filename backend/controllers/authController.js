// backend/controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/tokenUtils'); // ensure this exists

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !password || (!email && !phone)) {
      return res.status(400).json({ message: 'name/password and email or phone required' });
    }

    // duplicate check
    const existing = await User.findOne({
      $or: [
        email ? { email } : null,
        phone ? { phone } : null
      ].filter(Boolean)
    });
    if (existing) {
      return res.status(409).json({ message: 'User with that email or phone already exists' });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ fullName: name, email, phone, password: hashed });

    const token = generateToken({ id: user._id, role: user.role || 'user' });
    res.status(201).json({ token, user: { id: user._id, name: user.fullName } });
  } catch (err) {
    console.error('auth.register failed', err);
    res.status(500).json({ message: err.message || 'internal' });
  }
};

exports.login = async (req, res) => {
  try {
    const { phoneOrEmail, password } = req.body;
    if (!phoneOrEmail || !password) return res.status(400).json({ message: 'phoneOrEmail and password required' });

    const user = await User.findOne({ $or: [{ email: phoneOrEmail }, { phone: phoneOrEmail }] });
    if (!user) return res.status(404).json({ message: 'user not found' });

    // handle both sync and async comparePassword implementations
    let ok = false;
    if (typeof user.comparePassword === 'function') {
      try {
        const result = user.comparePassword(password);
        ok = result && typeof result.then === 'function' ? await result : result;
      } catch (e) {
        ok = false;
      }
    } else {
      ok = await bcrypt.compare(password, user.password);
    }

    if (!ok) return res.status(401).json({ message: 'invalid credentials' });

    const token = generateToken({ id: user._id, role: user.role || 'user' });
    res.json({ token, user: { id: user._id, name: user.fullName } });
  } catch (err) {
    console.error('auth.login failed', err);
    res.status(500).json({ message: err.message || 'internal' });
  }
};
