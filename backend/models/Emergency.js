const mongoose = require("mongoose");

const EmergencySchema = new mongoose.Schema({
  userId: { type: String, default: null },
  userPhone: { type: String, default: null },
  serviceId: { type: String, default: null },
  type: { type: String, default: "general" },
  category: { type: String, enum: ['incident', 'medical', 'crime', 'accident', 'general'], default: 'general' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number], // [longitude, latitude]
    address: { type: String, default: '' }
  },
  message: { type: String, default: "" },
  busId: { type: String, default: null },
  route: { type: String, default: null },
  passengerName: { type: String, default: null },
  
  // Audio recording fields
  audioFilePath: { type: String, default: null },
  audioFileName: { type: String, default: null },
  audioSize: { type: Number, default: null },
  audioMimeType: { type: String, default: null },
  recordingDuration: { type: Number, default: 0 }, // in seconds
  
  // Status and response tracking
  status: { type: String, enum: ['active', 'responding', 'resolved', 'closed'], default: "active" },
  responseTime: { type: String, default: null },
  assignedOfficer: { type: String, default: null },
  
  metadata: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Add index for location queries
EmergencySchema.index({ location: '2dsphere' });

// Add index for efficient querying
EmergencySchema.index({ status: 1, createdAt: -1 });
EmergencySchema.index({ category: 1, priority: 1 });

module.exports = mongoose.model("Emergency", EmergencySchema);
