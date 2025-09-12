// backend/controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/tokenUtils'); // make sure this file exists

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !password || (!email && !phone)) return res.status(400).json({ message: 'name/password and email or phone required' });

    // simple create (no duplicate check here for brevity)
    const hashed = bcrypt.hashSync(password, 10);
    const user = await User.create({ fullName: name, email, phone, password: hashed });
    const token = generateToken({ id: user._id, role: user.role || 'user' });
    res.status(201).json({ token, user: { id: user._id, name: user.fullName } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'internal' });
  }
};

exports.login = async (req, res) => {
  try {
    const { phoneOrEmail, password } = req.body;
    if (!phoneOrEmail || !password) return res.status(400).json({ message: 'phoneOrEmail and password required' });
    const user = await User.findOne({ $or: [{ email: phoneOrEmail }, { phone: phoneOrEmail }] });
    if (!user) return res.status(404).json({ message: 'user not found' });
    const ok = user.comparePassword ? user.comparePassword(password) : bcrypt.compareSync(password, user.password);
    if (!ok) return res.status(401).json({ message: 'invalid credentials' });
    const token = generateToken({ id: user._id, role: user.role || 'user' });
    res.json({ token, user: { id: user._id, name: user.fullName } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'internal' });
  }
};
