// routes/auth.js
const express = require("express");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const OTP_TTL_MIN = 10; // otp valid minutes

function generateOtpCode(length = 6) {
  // numeric otp
  let otp = "";
  for (let i = 0; i < length; i++) otp += Math.floor(Math.random() * 10);
  return otp;
}

// SIGN UP - creates user and returns minimal response; sends OTP to phone (console for now)
router.post("/signup", async (req, res) => {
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

    // basic validations
    if (!fullName || !email || !phone || !password || !confirmPassword) {
      return res
        .status(400)
        .json({ message: "Please provide required fields" });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }
    if (!acceptTerms) {
      return res
        .status(400)
        .json({ message: "You must accept the Terms of Service" });
    }

    // uniqueness checks
    const existingEmail = await User.findOne({ email });
    if (existingEmail)
      return res.status(400).json({ message: "Email already in use" });

    const existingPhone = await User.findOne({ phone });
    if (existingPhone)
      return res.status(400).json({ message: "Phone number already in use" });

    // create user (password will be hashed by pre-save)
    const user = new User({ fullName, email, phone, city, password });

    // create OTP
    const otpCode = generateOtpCode(6);
    user.otp = {
      code: otpCode,
      expiresAt: new Date(Date.now() + OTP_TTL_MIN * 60 * 1000),
    };

    await user.save();

    // TODO: replace console.log with real SMS provider (Twilio, etc.)
    console.log(
      `[OTP] send to ${phone}: ${otpCode} (valid ${OTP_TTL_MIN} min)`
    );

    return res.status(201).json({
      message: "User created. OTP sent to phone for verification.",
      userId: user._id,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
});

// VERIFY PHONE - user sends userId and otp
router.post("/verify-phone", async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp)
      return res.status(400).json({ message: "Missing parameters" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.otp || !user.otp.code)
      return res
        .status(400)
        .json({ message: "No OTP found. Request a new one." });

    if (user.isPhoneVerified)
      return res.status(400).json({ message: "Phone already verified" });

    if (user.otp.expiresAt < new Date()) {
      return res
        .status(400)
        .json({ message: "OTP expired. Request a new one." });
    }

    if (user.otp.code !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.isPhoneVerified = true;
    user.otp = undefined;
    await user.save();

    return res.json({ message: "Phone verified successfully" });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
});

// RESEND OTP
router.post("/resend-otp", async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: "Missing userId" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isPhoneVerified)
      return res.status(400).json({ message: "Phone already verified" });

    const otpCode = generateOtpCode(6);
    user.otp = {
      code: otpCode,
      expiresAt: new Date(Date.now() + OTP_TTL_MIN * 60 * 1000),
    };
    await user.save();

    console.log(
      `[OTP] resend to ${user.phone}: ${otpCode} (valid ${OTP_TTL_MIN} min)`
    );

    return res.json({ message: "OTP resent to phone" });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
});

// SIGN IN - same as before, checks email + password
router.post("/signin", async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Missing credentials" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid email or password" });

    // optionally check phone verification if you require it:
    // if (!user.isPhoneVerified) return res.status(403).json({ message: "Phone not verified" });

    const expiresIn = rememberMe ? "7d" : "1h";
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn });

    return res.json({
      message: "Login successful",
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
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
});

// FORGOT PASSWORD placeholder
router.post("/forgot-password", async (req, res) => {
  // implement email reset link or otp for password reset
  return res.json({
    message: "Forgot password endpoint - implement email/SMS sending",
  });
});

module.exports = router;
