// scripts/test.js
// Single script to seed Stops -> Routes -> Buses and then create Bookings that match backend/models/Booking.js
//
// Usage examples:
//   node scripts/test.js
//   MONGO_URI="mongodb://localhost:27017/busapp" NUM_ROUTES=2 BUSES_PER_ROUTE=2 NUM_BOOKINGS=4 node scripts/test.js
//   API_BASE="http://localhost:3000" AUTH_TOKEN="your_jwt" node scripts/test.js
//
// Env vars:
//   MONGO_URI      (optional) default mongodb://localhost:27017/busapp
//   API_BASE       (optional) base URL for API fallback (default http://localhost:3000)
//   AUTH_TOKEN     (optional) Bearer token used when using API fallback
//   NUM_ROUTES     (optional) default 3
//   BUSES_PER_ROUTE(optional) default 2
//   NUM_BOOKINGS   (optional) default 3

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUT_BUSES_FILE = path.join(PROJECT_ROOT, 'createdBuses.json');
const OUT_BOOKINGS_FILE = path.join(PROJECT_ROOT, 'createdBookings.json');

const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/busapp';
const API_BASE = process.env.API_BASE || 'http://localhost:3000';
const AUTH_TOKEN = process.env.AUTH_TOKEN || null;
const NUM_ROUTES = parseInt(process.env.NUM_ROUTES || '3', 10);
const BUSES_PER_ROUTE = parseInt(process.env.BUSES_PER_ROUTE || '2', 10);
const NUM_BOOKINGS = parseInt(process.env.NUM_BOOKINGS || '3', 10);

async function tryRequire(p) {
  try { return require(p); } catch (e) { return null; }
}
function randPick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

async function main() {
  console.log('== test.js starting ==');

  // Try loading project models (common paths)
  let StopModel = await tryRequire('../backend/models/Stop') || await tryRequire('../models/Stop') || await tryRequire('../models/stop');
  let RouteModel = await tryRequire('../backend/models/Route') || await tryRequire('../models/Route') || await tryRequire('../models/route');
  let BusModel = await tryRequire('../backend/models/Bus') || await tryRequire('../models/Bus') || await tryRequire('../models/bus');
  let BookingModel = await tryRequire('../backend/models/Booking') || await tryRequire('../models/Booking') || await tryRequire('../models/booking');
  let BookingService = await tryRequire('../backend/services/bookingService') || await tryRequire('../services/bookingService') || null;

  // ensure mongoose connection
  const mongoose = require('mongoose');
  if (!mongoose.connection || !mongoose.connection.readyState) {
    await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB at', MONGO);
  }

  // fallback minimal schemas (compatible with your backend models)
  if (!StopModel) {
    const stopSchema = new mongoose.Schema({
      name: { type: String, required: true },
      code: String,
      city: String,
      geom: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
      amenities: [String]
    }, { timestamps: true });
    stopSchema.index({ geom: '2dsphere' });
    StopModel = mongoose.models.Stop || mongoose.model('Stop', stopSchema);
    console.log('Using fallback Stop model');
  } else {
    StopModel = StopModel.default || StopModel;
    console.log('Using project Stop model');
  }

  if (!RouteModel) {
    const routeSchema = new mongoose.Schema({
      name: { type: String, required: true },
      code: String,
      city: String,
      stopIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Stop' }],
      polyline: String,
      active: { type: Boolean, default: true }
    }, { timestamps: true });
    RouteModel = mongoose.models.Route || mongoose.model('Route', routeSchema);
    console.log('Using fallback Route model');
  } else {
    RouteModel = RouteModel.default || RouteModel;
    console.log('Using project Route model');
  }

  if (!BusModel) {
    const busSchema = new mongoose.Schema({
      vehicleNo: { type: String, required: true, unique: true, trim: true, index: true },
      route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true, index: true },
      capacity: { type: Number, default: 50 },
      active: { type: Boolean, default: true },
      lastKnown: { ts: Date, lat: Number, lon: Number, speed: Number, heading: Number },
      currentTripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' }
    }, { timestamps: true });
    BusModel = mongoose.models.Bus || mongoose.model('Bus', busSchema);
    console.log('Using fallback Bus model');
  } else {
    BusModel = BusModel.default || BusModel;
    console.log('Using project Bus model');
  }

  if (BookingModel) {
    BookingModel = BookingModel.default || BookingModel;
    console.log('Using project Booking model');
  } else {
    console.log('No project Booking model found -> will use API fallback for creating bookings');
  }

  // axios for API fallback
  let axiosInst = axios.create({ baseURL: API_BASE, timeout: 15000 });
  if (AUTH_TOKEN) {
    axiosInst = axios.create({ baseURL: API_BASE, timeout: 15000, headers: { Authorization: `Bearer ${AUTH_TOKEN}` } });
    console.log('Using AUTH_TOKEN for API fallback');
  }

  // Angul location helpers
  const ANGUL_LAT = 20.8496, ANGUL_LON = 85.1016;
  const nearbyLat = () => ANGUL_LAT + (Math.random() - 0.5) * 0.02;
  const nearbyLon = () => ANGUL_LON + (Math.random() - 0.5) * 0.02;

  const routeTemplates = [
    ['Angul Bus Stand', 'Town Market', 'District Hospital', 'Angul Railway Station'],
    ['Angul Bus Stand', 'Main Road', 'Industrial Area Gate', 'NALCO Colony'],
    ['Town Market', 'School Road', 'Gopabandhu Nagar', 'Residential Colony']
  ];

  // create Stops, Routes, Buses
  const createdRoutes = [];
  const createdBuses = [];

  console.log(`Creating ${NUM_ROUTES} routes with ${BUSES_PER_ROUTE} buses each...`);
  for (let i = 0; i < NUM_ROUTES; i++) {
    const stopsForRoute = routeTemplates[i % routeTemplates.length];
    const stopDocs = [];
    for (let s = 0; s < stopsForRoute.length; s++) {
      const stop = await StopModel.create({
        name: stopsForRoute[s],
        code: `ANGL-S${i+1}-${s+1}`,
        city: 'Angul',
        geom: { type: 'Point', coordinates: [nearbyLon(), nearbyLat()] },
        amenities: []
      });
      stopDocs.push(stop);
    }

    const route = await RouteModel.create({
      name: `Angul Route ${i+1}`,
      code: `R-ANGL-${i+1}`,
      city: 'Angul',
      stopIds: stopDocs.map(x => x._id),
      polyline: '',
      active: true
    });

    createdRoutes.push({ _id: String(route._id), code: route.code, stops: stopDocs.map(s => ({ _id: String(s._id), name: s.name })) });
    console.log(`  created route ${route._id} (${stopDocs.length} stops)`);

    for (let j = 0; j < BUSES_PER_ROUTE; j++) {
      const vehicleNo = `OD-ANGL-${Math.floor(100 + Math.random()*900)}-${Date.now().toString().slice(-4)}${j}`;
      const capacity = j % 2 === 0 ? 30 : 40;
      const lastKnown = { ts: new Date(), lat: nearbyLat(), lon: nearbyLon(), speed: Math.round(Math.random()*50), heading: Math.round(Math.random()*360) };

      try {
        const bus = await BusModel.create({
          vehicleNo,
          route: route._id,
          capacity,
          active: true,
          lastKnown,
          currentTripId: null
        });
        createdBuses.push({ _id: String(bus._id), vehicleNo: bus.vehicleNo, route: String(route._id), capacity: bus.capacity, lastKnown: bus.lastKnown });
        console.log(`    created bus ${bus._id} ${bus.vehicleNo}`);
      } catch (err) {
        console.warn('    failed to create bus (maybe duplicate vehicleNo):', err.message || err);
      }
    }
  }

  // write buses file
  fs.writeFileSync(OUT_BUSES_FILE, JSON.stringify({ createdAt: new Date().toISOString(), routes: createdRoutes, buses: createdBuses }, null, 2));
  console.log('Wrote', OUT_BUSES_FILE);

  // create bookings (must include required fields amount and phone)
  console.log(`Creating ${NUM_BOOKINGS} bookings...`);
  const createdBookings = [];

  async function createBookingLocalOrApi(payload) {
    // prefer BookingService if present
    if (BookingService && typeof BookingService.createBooking === 'function') {
      return BookingService.createBooking(payload);
    }
    if (BookingModel && typeof BookingModel.create === 'function') {
      return BookingModel.create(payload);
    }
    // fallback to API
    const res = await axiosInst.post('/api/bookings', payload);
    return res.data;
  }

  for (let k = 0; k < NUM_BOOKINGS; k++) {
    const bus = randPick(createdBuses);
    if (!bus) break;

    const routeInfo = createdRoutes.find(rr => rr._id === String(bus.route));
    const stopNames = routeInfo ? routeInfo.stops.map(s => s.name) : ['Angul Bus Stand', 'Town Market', 'Angul Railway Station'];
    let boarding = randPick(stopNames);
    let dest = randPick(stopNames);
    if (boarding === dest) dest = stopNames.find(s => s !== boarding) || dest;

    const seatNumber = String((k % (bus.capacity || 30)) + 1);
    const now = new Date();
    const arrivalTs = new Date(now.getTime() + 1000 * 60 * (10 + k * 5));
    const amount = 50 + Math.floor(Math.random()*250);
    const phone = `90000${Math.floor(1000 + Math.random()*8000)}`; // dummy Indian-like number
    const upiTxnId = `txn_test_${Date.now()}_${k}`;

    // payload matches backend/models/Booking.js: includes required amount and phone
    const payload = {
      bus: bus._id,
      busNumber: bus.vehicleNo,
      routeNum: routeInfo ? routeInfo.code : '',
      seatNumber,
      stopName: boarding,
      arrivalTs,
      destination: dest,
      userId: null,
      amount,
      currency: 'INR',
      phone,
      status: 'PENDING',
      upiTxnId,
      paymentLogs: [{ method: 'test', txnId: upiTxnId, amount, ts: new Date() }]
    };

    try {
      const res = await createBookingLocalOrApi(payload);
      const bookingId = (res && (res._id || res.id)) || null;
      createdBookings.push({ bookingId, busId: bus._id, seatNumber, payload, response: res });
      console.log(`  created booking for bus ${bus.vehicleNo} seat ${seatNumber} -> bookingId: ${bookingId || '(api response)'}`);
    } catch (err) {
      console.error('  booking creation failed:', err.response ? err.response.data : err.message || err);
    }
  }

  fs.writeFileSync(OUT_BOOKINGS_FILE, JSON.stringify({ createdAt: new Date().toISOString(), bookings: createdBookings }, null, 2));
  console.log('Wrote', OUT_BOOKINGS_FILE);

  // cleanup
  try { await mongoose.disconnect(); console.log('Disconnected MongoDB'); } catch(e){}
  console.log('== test.js finished ==');
  process.exit(0);
}

main().catch(e => {
  console.error('Fatal error in test.js:', e);
  process.exit(1);
});
