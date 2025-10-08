// backend/controllers/telemetryController.js
const fs = require('fs');
const path = require('path');

// Paths
const LOG_DIR = process.env.LOG_DIR || path.join(__dirname, '..', 'backend_logs');
const SCHEDULES_PATH = path.join(process.cwd(), 'frontend', 'public', 'routes', 'bus_schedules.json');
const CONFIG_PATH = path.join(process.cwd(), 'config', 'simulator_config.json');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

// In-memory latest state by bus_id (updated by simulator)
const latestState = {}; // { [bus_id]: payload }

// Helper functions
function appendLog(filename, line) {
  try {
    fs.appendFileSync(path.join(LOG_DIR, filename), line + "\n");
  } catch (e) {
    console.warn("appendLog failed", e.message);
  }
}

// Telemetry handlers
const handleTelemetryPost = (req, res, io) => {
  const payload = req.body;
  console.log('Received telemetry:', payload);

  if (!payload || !payload.bus_id) {
    return res.status(400).json({ error: 'Missing bus_id' });
  }

  // Store latest state
  latestState[payload.bus_id] = payload;

  // Log telemetry
  const logLine = `${new Date().toISOString()} ${JSON.stringify(payload)}`;
  appendLog("telemetry.log", logLine);

  // Broadcast via Socket.IO
  if (io) {
    io.emit("telemetry", payload);
  }

  // Check for alerts based on telemetry data
  const alerts = checkForAlerts(payload);
  alerts.forEach(alert => {
    const alertLogLine = `${new Date().toISOString()} ALERT: ${JSON.stringify(alert)}`;
    appendLog("alerts.log", alertLogLine);
    
    if (io) {
      io.emit("alert", alert);
    }
  });

  res.json({ status: 'received', bus_id: payload.bus_id });
};

const getBusById = (req, res) => {
  const { bus_id } = req.params;
  
  try {
    // Try to read from bus schedules first
    let buses = [];
    if (fs.existsSync(SCHEDULES_PATH)) {
      const raw = fs.readFileSync(SCHEDULES_PATH, "utf8");
      const data = JSON.parse(raw);
      buses = data.buses || [];
    } else if (fs.existsSync(CONFIG_PATH)) {
      // Fallback to config file
      const configRaw = fs.readFileSync(CONFIG_PATH, "utf8");
      const config = JSON.parse(configRaw);
      buses = (config.bus_ids || []).map(id => ({
        bus_id: id,
        bus_number: `ANGUL${id}`,
        route_name: `Route ${id}`,
        status: 'active'
      }));
    }
    
    // Find the bus
    const bus = buses.find(b => 
      b.bus_id === bus_id || 
      b.id === bus_id || 
      b.bus_id === parseInt(bus_id) || 
      b.id === parseInt(bus_id)
    );
    
    if (!bus) {
      return res.status(404).json({ error: "bus not found" });
    }

    // Merge with live state if available
    const live = latestState[bus_id] || latestState[parseInt(bus_id)];
    const merged = { ...bus, live_status: live || bus.live_status || null };
    
    return res.json(merged);
  } catch (e) {
    console.error("failed to read schedules", e);
    return res.status(500).json({ error: "server error" });
  }
};

const getAllBuses = (req, res) => {
  try {
    // Try simulator config first for bus IDs, then bus schedules for details
    let buses = [];
    if (fs.existsSync(SCHEDULES_PATH)) {
      const raw = fs.readFileSync(SCHEDULES_PATH, "utf8");
      const data = JSON.parse(raw);
      buses = data.buses || [];
    } else if (fs.existsSync(CONFIG_PATH)) {
      // Fallback to config file bus IDs
      const configRaw = fs.readFileSync(CONFIG_PATH, "utf8");
      const config = JSON.parse(configRaw);
      buses = (config.bus_ids || []).map(id => ({
        bus_id: id,
        bus_number: `ANGUL${id}`,
        route_name: `Route ${id}`,
        status: 'active'
      }));
    }
    
    // Enhance with live status
    const enhancedBuses = buses.map(bus => {
      const busId = bus.bus_id || bus.id;
      const live = latestState[busId];
      return { ...bus, live_status: live || bus.live_status || null };
    });
    
    return res.json(enhancedBuses);
  } catch (e) {
    console.error("failed to read schedules", e);
    return res.status(500).json({ error: "server error" });
  }
};

// Alert checking logic
function checkForAlerts(payload) {
  const alerts = [];
  
  // Speed alert
  if (payload.speed > 80) {
    alerts.push({
      type: 'SPEED_VIOLATION',
      bus_id: payload.bus_id,
      message: `Bus ${payload.bus_id} exceeding speed limit: ${payload.speed} km/h`,
      timestamp: new Date().toISOString(),
      severity: 'HIGH'
    });
  }
  
  // Route deviation alert (basic check)
  if (payload.route_deviation && payload.route_deviation > 500) {
    alerts.push({
      type: 'ROUTE_DEVIATION',
      bus_id: payload.bus_id,
      message: `Bus ${payload.bus_id} deviating from route: ${payload.route_deviation}m`,
      timestamp: new Date().toISOString(),
      severity: 'MEDIUM'
    });
  }
  
  // Emergency brake alert
  if (payload.emergency_brake) {
    alerts.push({
      type: 'EMERGENCY_BRAKE',
      bus_id: payload.bus_id,
      message: `Emergency brake activated on Bus ${payload.bus_id}`,
      timestamp: new Date().toISOString(),
      severity: 'HIGH'
    });
  }
  
  return alerts;
}

// Get latest state for all buses
const getLatestStates = (req, res) => {
  res.json(latestState);
};

module.exports = {
  handleTelemetryPost,
  getBusById,
  getAllBuses,
  getLatestStates,
  appendLog,
  latestState
};