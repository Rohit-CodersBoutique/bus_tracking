// dev-scripts/simulate_gps_to_node.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---------- Config (edit here) ----------
const CONFIG = {
  number_of_buses: 7,
  bus_ids: [101, 102, 103, 104, 105, 106, 107],
  update_interval_seconds: 3, // telemetry frequency
  endpoint_url: process.env.TELEMETRY_HOST && process.env.TELEMETRY_PORT 
    ? `${process.env.TELEMETRY_HOST}:${process.env.TELEMETRY_PORT}/api/telemetry`
    : "http://localhost:3001/api/telemetry", // Updated to match main backend
  alerts_endpoint_url: process.env.TELEMETRY_HOST && process.env.TELEMETRY_PORT 
    ? `${process.env.TELEMETRY_HOST}:${process.env.TELEMETRY_PORT}/api/alerts`
    : "http://localhost:3001/api/alerts",
  route_deviation_threshold_m: 50,
  dwell_times: { endpoint: 30, middle_range: [15, 30] },
  alternate_route_buses: {
    103: { diverge_at: "stop_2", rejoin_at: "stop_4", branch_id: "alt_103_1" },
    106: { diverge_at: "stop_2", rejoin_at: "stop_5", branch_id: "alt_106_1" },
  },
  random_seed: 42,
  time_scale: 1, // 1 = real time; >1 speeds up the sim (fast-forward)
  simulate_duration_seconds: 60 * 60 * 3, // 3 hours simulated
  start_stagger_seconds: 30, // 30 seconds stagger between bus starts
  gps_jitter_deg: 0.00005,
};
// ---------- end config ----------

const ROUTES = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "routes", "route_1.json"), "utf8")
);

const writeDeviationCsvPath = path.join(
  __dirname,
  "..",
  "..",
  "sim_deviations.csv"
);
fs.writeFileSync(
  writeDeviationCsvPath,
  "timestamp,bus_id,event,expected_route,actual_segment,at_stop\n"
);

const fetchJson = async (url, body) => {
  try {
    // native fetch in modern Node
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res;
  } catch (e) {
    console.error("POST ERROR", e.message);
    return null;
  }
};

// Haversine & utilities
const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;

function haversineDistMeters(aLat, aLon, bLat, bLon) {
  const R = 6371000;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const la = toRad(aLat);
  const lb = toRad(bLat);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la) * Math.cos(lb) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  return R * c;
}
function bearingDeg(aLat, aLon, bLat, bLon) {
  const y = Math.sin(toRad(bLon - aLon)) * Math.cos(toRad(bLat));
  const x =
    Math.cos(toRad(aLat)) * Math.sin(toRad(bLat)) -
    Math.sin(toRad(aLat)) *
      Math.cos(toRad(bLat)) *
      Math.cos(toRad(bLon - aLon));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
function moveToward(aLat, aLon, bLat, bLon, meters) {
  // move from a toward b by meters along great-circle approximation (small distances)
  const total = haversineDistMeters(aLat, aLon, bLat, bLon);
  if (total === 0 || meters >= total) return { lat: bLat, lon: bLon };
  const fraction = meters / total;
  // simple linear interpolation in lat/lon (good enough for short segments)
  const lat = aLat + (bLat - aLat) * fraction;
  const lon = aLon + (bLon - aLon) * fraction;
  return { lat, lon };
}

// seeded RNG (simple LCG)
function seededRng(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const rnd = seededRng(CONFIG.random_seed);

// find nearest distance from a point to polyline (meters)
function pointToPolylineDistanceMeters(lat, lon, polyline) {
  let min = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const [lat1, lon1] = polyline[i];
    const [lat2, lon2] = polyline[i + 1];
    // project point onto segment via simple sampling (coarse but fine for few points)
    const steps = 8;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const latp = lat1 + (lat2 - lat1) * t;
      const lonp = lon1 + (lon2 - lon1) * t;
      const d = haversineDistMeters(lat, lon, latp, lonp);
      if (d < min) min = d;
    }
  }
  return min;
}

// Build internal route structures
const routeMap = {};
for (const r of ROUTES) {
  routeMap[r.route_id] = r;
}

// Map each bus to a route (1-to-1: bus 101 -> route_1, 102 -> route_2...)
const busAssignments = {};
for (let i = 0; i < CONFIG.number_of_buses; i++) {
  const busId = CONFIG.bus_ids[i];
  const routeIndex = i % ROUTES.length;
  busAssignments[busId] = ROUTES[routeIndex].route_id;
}

// Bus runtime state
class BusState {
  constructor(bus_id, route_id, start_offset_seconds = 0) {
    this.bus_id = bus_id;
    this.route_id = route_id;
    this.route = routeMap[route_id];
    this.altBranch = null; // if currently on branch, object
    this.onBranch = false;
    this.branchId = null;
    this.direction = 1; // 1 = forward, -1 = back
    this.currentSegmentIndex = 0; // index in active polyline
    this.currentPos = {
      lat: this.route.polyline[0][0],
      lon: this.route.polyline[0][1],
    };
    this.status = "dwell"; // start with dwell at origin
    this.nextStopIndex = 1; // index into stops array (target)
    this.prevStopIndex = 0;
    this.dwellEndSimSeconds = 0;
    this.started = false;
    this.startOffsetSeconds = start_offset_seconds;
    this.lastUpdateSimSeconds = 0;
    this.expectedRouteId = route_id;
    this.lastHeading = 0;
  }
}

// create buses with staggered start offsets
const buses = {};
for (let i = 0; i < CONFIG.number_of_buses; i++) {
  const busId = CONFIG.bus_ids[i];
  const route_id = busAssignments[busId];
  const offset = i * CONFIG.start_stagger_seconds;
  buses[busId] = new BusState(busId, route_id, offset);
}

// simulation time
let simSeconds = 0;
const simEnd = CONFIG.simulate_duration_seconds;

// helper: find nearest stop index if within tolerance (20m)
function findNearbyStop(stops, lat, lon, tolerance_m = 20) {
  for (let i = 0; i < stops.length; i++) {
    const s = stops[i];
    const d = haversineDistMeters(lat, lon, s.lat, s.lon);
    if (d <= tolerance_m) return i;
  }
  return -1;
}

function getStopId(stops, idx) {
  if (idx < 0 || idx >= stops.length) return null;
  return stops[idx].id;
}

function logAndSaveDeviation(alert) {
  const line = `${new Date(alert.timestamp).toISOString()},${alert.bus_id},${
    alert.alert_type
  },${alert.expected_route},${alert.actual_segment},${alert.at_stop}\n`;
  fs.appendFileSync(writeDeviationCsvPath, line);
  // also POST to alerts endpoint
  fetchJson(CONFIG.alerts_endpoint_url, alert).catch(() => {});
  console.log(
    `[ALERT] ${alert.bus_id} ${alert.alert_type} at ${alert.at_stop} -> ${alert.actual_segment}`
  );
}

// build active polyline for route (or branch)
function getActivePolylineForBus(bs) {
  let polyline;
  if (bs.onBranch && bs.altBranch) {
    polyline = bs.altBranch.waypoints.map((w) => [w[0], w[1]]);
  } else {
    polyline = bs.route.polyline.map((p) => [p[0], p[1]]);
  }
  if (bs.direction === -1) {
    return polyline.slice().reverse();
  }
  return polyline;
}

// create telemetry payload and POST
async function sendTelemetry(bs, additionalEvent = null, note = null) {
  const ts = new Date(Date.now() - 0 + 0).toISOString(); // real timestamp; could be sim-time if needed
  const lat = bs.currentPos.lat + (rnd() - 0.5) * CONFIG.gps_jitter_deg * 2;
  const lon = bs.currentPos.lon + (rnd() - 0.5) * CONFIG.gps_jitter_deg * 2;
  
  const currentStops = bs.direction === 1 ? bs.route.stops : [...bs.route.stops].reverse();
  const nextStopId = getStopId(currentStops, bs.nextStopIndex);
  const prevStopId = getStopId(currentStops, bs.prevStopIndex);

  // distance to next stop (approx)
  let distance_to_next_stop_m = null;
  if (nextStopId) {
    const nextStop = currentStops[bs.nextStopIndex];
    distance_to_next_stop_m = Math.round(
      haversineDistMeters(lat, lon, nextStop.lat, nextStop.lon)
    );
  }
  // speed approximate: use nominal or 0 if dwell
  const speed_kmh = bs.status === "dwell" ? 0 : bs.route.nominal_speed_kmh;
  let heading = bs.lastHeading ?? 0;
  const activePolylineForHeading = getActivePolylineForBus(bs);
  const nextSegmentIndex = bs.currentSegmentIndex + 1;
  if (nextSegmentIndex >= 0 && nextSegmentIndex < activePolylineForHeading.length) {
    const [nextLat, nextLon] = activePolylineForHeading[nextSegmentIndex];
    heading = bearingDeg(bs.currentPos.lat, bs.currentPos.lon, nextLat, nextLon);
    bs.lastHeading = heading;
  }
  const payload = {
    bus_id: bs.bus_id,
    timestamp: ts,
    lat: Number(lat.toFixed(6)),
    lon: Number(lon.toFixed(6)),
    speed_kmh: Number(speed_kmh.toFixed(1)),
    heading: Number(heading.toFixed(1)),
    route_id: bs.expectedRouteId,
    next_stop_id: nextStopId,
    prev_stop_id: prevStopId,
    distance_to_next_stop_m,
    status: bs.status,
    event: additionalEvent,
    note: note,
  };
  // Send
  try {
    await fetchJson(CONFIG.endpoint_url, payload);
  } catch (e) {
    // ignore
  }
  // short console summary
  console.log(
    `[POST] bus ${bs.bus_id} ${bs.status} ${bs.route_id} pos ${payload.lat},${
      payload.lon
    } event:${additionalEvent || ""}`
  );
}

// advance bus for elapsed sim seconds deltaS
async function advanceBus(bs, deltaS) {
  // Start delay check
  if (!bs.started) {
    if (simSeconds < bs.startOffsetSeconds) return;
    bs.started = true;
    // initial dwell at origin
    bs.status = "dwell";
    bs.dwellEndSimSeconds = simSeconds + CONFIG.dwell_times.endpoint;
    // send initial telemetry
    await sendTelemetry(bs);
    return;
  }

  // handle dwell
  if (bs.status === "dwell") {
    if (simSeconds >= bs.dwellEndSimSeconds) {
      bs.status = "moving";
      await sendTelemetry(bs);
    } else {
      // still dwelling: send dwell telemetry every update
      await sendTelemetry(bs);
      return;
    }
  }

  // moving: compute movement distance
  const speed_kmh = bs.route.nominal_speed_kmh;
  const metersPerSec = (speed_kmh * 1000) / 3600;
  const effectiveMeters = metersPerSec * deltaS * CONFIG.time_scale;

  // find active polyline and move along segments
  const activePolyline = getActivePolylineForBus(bs);
  // ensure current segment index is valid
  if (bs.currentSegmentIndex >= activePolyline.length - 1)
    bs.currentSegmentIndex = activePolyline.length - 2;
  if (bs.currentSegmentIndex < 0) bs.currentSegmentIndex = 0;

  let remain = effectiveMeters;
  let curLat = bs.currentPos.lat;
  let curLon = bs.currentPos.lon;
  let segIdx = bs.currentSegmentIndex;
  let moved = false;

  while (remain > 0) {
    const targetIdx = segIdx + 1; // Always move forward in the (potentially reversed) polyline
    if (targetIdx >= activePolyline.length) {
      // reached endpoint of polyline
      const endpoint = activePolyline[activePolyline.length - 1];
      curLat = endpoint[0];
      curLon = endpoint[1];
      bs.currentPos = { lat: curLat, lon: curLon };
      bs.status = "dwell";
      bs.dwellEndSimSeconds = simSeconds + CONFIG.dwell_times.endpoint;
        // Determine if we are currently at forward end or reverse end BEFORE flipping
        const wasForward = bs.direction === 1;
        // flip direction for next leg
        bs.direction *= -1;
        // After flip: rebuild indices relative to new direction ordering
        const stopsOrdered = bs.direction === 1 ? bs.route.stops : [...bs.route.stops].reverse();
        // If we were going forward, we had reached last stop; now we start from index 0 going to 1
        // If we were going backward, we had reached first stop; now we start from index 0 going to 1 (in reversed list)
        bs.prevStopIndex = 0; // we are dwelling at the new origin for this direction
        bs.nextStopIndex = stopsOrdered.length > 1 ? 1 : 0;
        bs.currentSegmentIndex = 0; // restart along new active polyline direction

      await sendTelemetry(bs);
      return;
    }

    const segA = activePolyline[segIdx];
    const segB = activePolyline[targetIdx];
    const distToB = haversineDistMeters(curLat, curLon, segB[0], segB[1]);

    if (remain >= distToB) {
      curLat = segB[0];
      curLon = segB[1];
      remain -= distToB;
      moved = true;
      segIdx = targetIdx;
    } else {
      const movedPt = moveToward(curLat, curLon, segB[0], segB[1], remain);
      curLat = movedPt.lat;
      curLon = movedPt.lon;
      remain = 0;
      moved = true;
    }
  }

  bs.currentSegmentIndex = segIdx;
  bs.currentPos = { lat: curLat, lon: curLon };

  // update heading
  const nextIdx = bs.currentSegmentIndex + 1;
  let heading = bs.lastHeading || 0;
  if (nextIdx < activePolyline.length) {
    heading = bearingDeg(
      curLat,
      curLon,
      activePolyline[nextIdx][0],
      activePolyline[nextIdx][1]
    );
    bs.lastHeading = heading;
  }

  // detect if near a stop
  const currentStops = bs.direction === 1 ? bs.route.stops : [...bs.route.stops].reverse();
  const nearbyStopIdx = findNearbyStop(
    currentStops,
    bs.currentPos.lat,
    bs.currentPos.lon,
    20
  );

  if (nearbyStopIdx !== -1 && nearbyStopIdx !== bs.prevStopIndex) {
    bs.status = "dwell";
    bs.prevStopIndex = nearbyStopIdx;
    bs.nextStopIndex = nearbyStopIdx + 1;
    
    const atEndpoint = nearbyStopIdx === 0 || nearbyStopIdx === currentStops.length - 1;
    const dwellSec = atEndpoint
      ? CONFIG.dwell_times.endpoint
      : Math.round(
          CONFIG.dwell_times.middle_range[0] +
            rnd() *
              (CONFIG.dwell_times.middle_range[1] -
                CONFIG.dwell_times.middle_range[0])
        );
    bs.dwellEndSimSeconds = simSeconds + dwellSec;
    await sendTelemetry(bs);
    return;
  }
  
  // Not at stop: check route deviation distance to expected polyline
  const distToAssigned = pointToPolylineDistanceMeters(
    bs.currentPos.lat,
    bs.currentPos.lon,
    bs.route.polyline
  );
  if (!bs.onBranch && distToAssigned > CONFIG.route_deviation_threshold_m) {
    // We are off-route unexpectedly -> emit deviation (simulator-driven)
    const alert = {
      alert_type: "route_deviation",
      bus_id: bs.bus_id,
      expected_route: bs.route_id,
      actual_segment: "off_route",
      at_stop: null,
      timestamp: new Date().toISOString(),
    };
    logAndSaveDeviation(alert);
    await sendTelemetry(bs, "route_deviation_start", "off route");
    bs.onBranch = true;
    bs.branchId = "off_route";
  }

  // send telemetry
  await sendTelemetry(bs);
}

// Simulation loop
(async function runSim() {
  console.log(
    "Simulator starting. Time scale:",
    CONFIG.time_scale,
    "update_interval_seconds:",
    CONFIG.update_interval_seconds
  );
  const realIntervalMs =
    (CONFIG.update_interval_seconds * 1000) / CONFIG.time_scale;

  let lastReal = Date.now();
  let lastSimSec = simSeconds;

  const interval = setInterval(async () => {
    const nowReal = Date.now();
    const realDeltaMs = nowReal - lastReal;
    lastReal = nowReal;
    // simulate delta seconds
    const deltaSimS = (realDeltaMs / 1000) * CONFIG.time_scale;
    simSeconds += deltaSimS;

    // Advance each bus
    for (const bid of Object.keys(buses)) {
      const bs = buses[bid];
      try {
        await advanceBus(bs, deltaSimS);
      } catch (e) {
        console.error("bus advance error", e.message);
      }
    }

    if (simSeconds >= simEnd) {
      console.log("Simulation finished (simSeconds reached).");
      clearInterval(interval);
    }
  }, realIntervalMs);
})();
