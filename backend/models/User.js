// backend/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: { type: String, required: true, unique: true, trim: true },
  city: { type: String, trim: true },
  password: { type: String, required: true },
  isPhoneVerified: { type: Boolean, default: false },
  otp: {
    code: String,
    expiresAt: Date,
  },
  createdAt: { type: Date, default: Date.now },
});

// Use synchronous hashing in pre-save for simplicity (acceptable in small apps/dev)
userSchema.pre('save', function (next) {
  if (!this.isModified('password')) return next();
  try {
    const saltRounds = 10;
    this.password = bcrypt.hashSync(this.password, saltRounds);
    return next();
  } catch (err) {
    return next(err);
  }
});

// Compare password method (sync)
userSchema.methods.comparePassword = function (plain) {
  try {
    return bcrypt.compareSync(plain, this.password);
  } catch (err) {
    // in case of error, return false
    return false;
  }
};

module.exports = mongoose.model('User', userSchema);
