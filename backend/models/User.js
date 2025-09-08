const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, unique: true, sparse: true, index: true },
    phone: { type: String, trim: true, unique: true, sparse: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'driver', 'admin'], default: 'user', index: true },
    preferences: {
      avoidCrowded: { type: Boolean, default: false },
      preferSaferRoutes: { type: Boolean, default: true },
      homeStopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stop' },
      workStopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stop' }
    },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// helper for setting password
userSchema.methods.setPassword = async function (plain) {
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(plain, salt);
};
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
