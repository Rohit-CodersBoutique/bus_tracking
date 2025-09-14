// backend/controllers/sosController.js
const Emergency = require("../models/Emergency");
// Optional: const safetyService = require('../services/safetyService');

const SERVICE_NUMBERS = {
  police: "100",
  medical: "108",
  fire: "101",
  women: "1091",
  transport: "+91-731-2345678",
};

exports.createAlert = async (req, res) => {
  try {
    const {
      userId,
      userPhone,
      serviceId,
      type,
      location,
      message,
      busId,
      metadata,
    } = req.body;

    if (
      !location ||
      typeof location.lat !== "number" ||
      typeof location.lng !== "number"
    ) {
      return res
        .status(400)
        .json({ success: false, error: "Missing or invalid location" });
    }

    const emergency = new Emergency({
      userId: userId || null,
      userPhone: userPhone || null,
      serviceId: serviceId || null,
      type: type || SERVICE_NUMBERS[serviceId] ? serviceId : "general",
      location,
      message: message || "",
      busId: busId || null,
      metadata: metadata || {},
    });

    await emergency.save();

    // Emit real-time alert to admin dashboard
    try {
      const io = req.io || (req.app && req.app.get && req.app.get('io'));
      if (io && typeof io.emit === 'function') {
        const alertData = {
          id: emergency._id,
          type: emergency.type,
          priority: "high", // All SOS alerts are high priority
          status: "active",
          timestamp: emergency.createdAt,
          busId: emergency.busId,
          route: emergency.metadata?.route || "Unknown Route",
          location: typeof emergency.location === 'string' ? emergency.location : 
                   `Lat: ${emergency.location.lat}, Lng: ${emergency.location.lng}`,
          coordinates: emergency.location,
          passengerPhone: emergency.userPhone,
          passengerName: emergency.metadata?.passengerName || "Unknown Passenger",
          description: emergency.message || "Emergency SOS activated - Passenger requires immediate assistance",
          responseTime: "Pending",
          assignedOfficer: "Auto-assigning...",
          ticketId: emergency.metadata?.ticketId || null,
          userId: emergency.userId
        };
        
        // Emit to admin emergency center
        io.emit('emergency-alert', alertData);
        console.log('Emitted emergency alert to admin dashboard:', alertData.id);
      } else {
        console.warn('No io instance available to emit emergency alert');
      }
    } catch (e) {
      console.warn('Failed to emit emergency alert:', e && e.message ? e.message : e);
    }

    // OPTIONAL: notify via existing safetyService or mapboxClient logic
    // e.g. safetyService.notifyNearestResponder(emergency)

    // OPTIONAL: send SMS/call via Twilio (if you configure it) — we'll log for now
    const serviceNumber = SERVICE_NUMBERS[serviceId] || null;
    if (serviceNumber) {
      console.log(
        `[SOS] Would notify service ${serviceId} at ${serviceNumber}. Message:`,
        message
      );
      // Plug your SMS sender here (twilio, etc.)
    }

    return res.status(201).json({ success: true, emergency });
  } catch (err) {
    console.error("sosController.createAlert error", err);
    return res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { userId } = req.query;
    const filter = {};
    if (userId) filter.userId = userId;
    // optionally filter by busId, serviceId, etc.
    const history = await Emergency.find(filter)
      .sort({ createdAt: -1 })
      .limit(200);
    return res.json({ success: true, history });
  } catch (err) {
    console.error("sosController.getHistory error", err);
    return res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getContacts = async (req, res) => {
  try {
    const contacts = [
      { name: "Police", number: "100", type: "emergency" },
      { name: "Ambulance", number: "108", type: "medical" },
      { name: "Fire Department", number: "101", type: "fire" },
      { name: "Women Helpline", number: "1091", type: "women" },
      { name: "Transport Authority", number: "+91-731-2345678", type: "transport" },
      { name: "Tourist Helpline", number: "1363", type: "tourist" }
    ];
    
    return res.json({ success: true, contacts });
  } catch (err) {
    console.error("sosController.getContacts error", err);
    return res.status(500).json({ success: false, error: "Server error" });
  }
};
