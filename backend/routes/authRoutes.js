const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// Whoami endpoint for checking current user
router.get('/me', (req, res) => {
  if (req.user) return res.json({ ok: true, user: req.user });
  return res.json({ ok: true, user: null });
});

// Registration endpoint - sends OTP
router.post("/register", async (req, res) => {
  try {
    const { phone, name } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required"
      });
    }

    console.log(`OTP request for phone: ${phone}`);
    
    // In a real app, you would send SMS here
    // For demo, we'll just log the OTP to console
    const otp = "123456";
    console.log(`OTP for ${phone}: ${otp}`);

    res.json({
      success: true,
      message: "OTP sent successfully. Use 123456 for demo."
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during registration"
    });
  }
});

// Login endpoint - verifies OTP
router.post("/login", async (req, res) => {
  try {
    const { phone, otp } = req.body;

    // For demo purposes, accept any 6-digit OTP or specifically "123456"
    if (!phone || !otp || otp.length !== 6) {
      return res.status(400).json({
        success: false,
        message: "Phone number and 6-digit OTP are required"
      });
    }

    // Find or create user
    let user = await User.findOne({ phone }).catch(() => null);
    if (!user) {
      user = new User({
        phone,
        fullName: "Demo User",
        isVerified: true
      });
      try {
        await user.save();
      } catch (err) {
        // If User model doesn't exist, create a mock user
        user = {
          _id: "demo-user-id",
          phone,
          fullName: "Demo User"
        };
      }
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id, phone: user.phone }, 
      JWT_SECRET, 
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.fullName,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login"
    });
  }
});

module.exports = router;
