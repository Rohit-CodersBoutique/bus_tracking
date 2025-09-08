const BusLocation = require("../models/BusLocation");
const Bus = require("../models/Bus");

exports.updateLocation = async (req, res) => {
  try {
    const { busId, lat, lon, speed, heading } = req.body;

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: "Bus not found" });

    const location = new BusLocation({ bus: busId, lat, lon, speed, heading });
    await location.save();

    // Push to socket (optional later)
    req.io.emit("busLocationUpdate", { busId, lat, lon, speed });

    res.json({ success: true, location });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
