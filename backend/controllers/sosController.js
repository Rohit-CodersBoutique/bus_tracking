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
