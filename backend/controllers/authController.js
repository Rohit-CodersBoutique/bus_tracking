const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

const ALLOWED_ROLES = ['user', 'driver', 'admin'];

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !password || (!email && !phone)) {
      return res.status(400).json({ message: 'name, password, and either email or phone are required' });
    }

    // Optional: prevent duplicate email/phone
    const existing = await User.findOne({
      $or: [
        email ? { email } : null,
        phone ? { phone } : null
      ].filter(Boolean)
    });
    if (existing) {
      return res.status(409).json({ message: 'User with provided email/phone already exists' });
    }

    const normalizedRole = ALLOWED_ROLES.includes(role) ? role : 'user';

    const ALLOWED_ROLES = ['user','driver','admin'];

const user = new User({
  name,
  email,
  phone,
  role: ALLOWED_ROLES.includes(role) ? role : 'user'   
});

    await user.setPassword(password); // assumes your model implements this
    await user.save();

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
// accepts either {email, password} or {phone, password}
exports.login = async (req, res, next) => {
  try {
    const { email, phone, password } = req.body;

    if (!password || (!email && !phone)) {
      return res.status(400).json({ message: 'password and either email or phone are required' });
    }

    const query = email ? { email } : { phone };
    const user = await User.findOne(query).select('+passwordHash');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await user.comparePassword(password); // assumes your model implements this
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.me = async (req, res, next) => {
  try {
    // assumes auth middleware decoded JWT and set req.userId
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
