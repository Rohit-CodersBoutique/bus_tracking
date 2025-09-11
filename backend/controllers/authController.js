// controllers/authController.js
const bcrypt = require("bcrypt");
const User = require("../models/User");
const { generateToken } = require("../utils/tokenUtils");

/**
 * Register new user
 */
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    // Basic validation
    if (!name || (!email && !phone) || !password) {
      return res.status(400).json({ message: "name, password, and either email or phone are required" });
    }

    // Check if user already exists
    const existing = await User.findOne({ $or: [{ email }, { phone }] });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      phone,
      password: hashed,
      role: role || "user"
    });

    await user.save();

    const token = generateToken({ id: user._id, role: user.role });

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Login user
 */
exports.login = async (req, res) => {
  try {
    const { phoneOrEmail, password } = req.body;

    if (!phoneOrEmail || !password) {
      return res.status(400).json({ message: "phoneOrEmail and password are required" });
    }

    // Find user by phone or email
    const user = await User.findOne({
      $or: [{ email: phoneOrEmail }, { phone: phoneOrEmail }]
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Validate password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const token = generateToken({ id: user._id, role: user.role });

    res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
