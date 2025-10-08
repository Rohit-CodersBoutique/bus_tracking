# Bus Tracking System Backend

A robust backend for real-time bus tracking, booking management, emergency response, and AI-assisted features.

## 📁 Folder Structure

```
backend/
├── config/                 # Configuration files for database, keys, and logging
├── controllers/           # Request handlers and business logic
├── middlewares/          # Express middleware for auth, validation, and error handling
├── models/              # MongoDB schemas and models
├── routes/             # API route definitions
├── services/          # External service integrations (Maps, SMS, Payments)
├── sockets/          # WebSocket handlers for real-time updates
├── tests/           # Test suites and helpers
├── utils/          # Utility functions and constants
└── validators/    # Request validation schemas
```

## 🚀 Core Features

### 1. Authentication & Authorization

**Location:** `routes/auth.js`, `middlewares/authMiddleware.js`
**Features:**

- User registration with phone verification
- JWT-based authentication
- Role-based access control (Admin, Driver, User)

**APIs:**

```javascript
POST   /api/auth/register        // Register new user (also /api/auth/signup)
POST   /api/auth/login           // Login user (also /api/auth/signin)
POST   /api/auth/verify-phone    // Verify phone OTP
POST   /api/auth/resend-otp      // Resend phone OTP
POST   /api/auth/otp/register    // Demo OTP register (sends 123456 in logs)
POST   /api/auth/otp/login       // Demo OTP login (accepts 123456)
GET    /api/auth/me              // Who am I (returns req.user if middleware used)
POST   /api/auth/forgot-password // Placeholder
```

### 2. Real-time Bus Tracking

**Location:** `controllers/busController.js`, `controllers/driverController.js`, `routes/busRoutes.js`, `routes/driverRoutes.js`, `sockets/driverSocket.js`
**Features:**

- Live GPS tracking
- Real-time location updates
- ETA calculations
- Crowd estimates

**APIs:**

```javascript
GET    /api/bus/active                 // Get all active buses
GET    /api/bus/live                   // Get all active buses with last location
GET    /api/bus/route/:routeId         // Get buses by route
GET    /api/bus/:id                    // Get specific bus details (with last location)
GET    /api/bus/location/:busId        // Get current location for a bus
GET    /api/bus/eta/:busId?stopLat&stopLon  // ETA from bus to a stop
POST   /api/driver/update-location     // Update bus location (driver/simulator)

WebSocket:
- Root namespace: emits 'busLocationUpdate' (HTTP driver updates)
- Driver namespace: '/driver' (JWT-auth) listens for 'gps' from driver app
- Public namespace: '/public' emits compact 'bus:update' events
```

### 3. Booking System

**Location:** `controllers/bookingController.js`, `controllers/paymentController.js`, `routes/bookingRoutes.js`, `routes/paymentRoutes.js`
**Features:**

- Ticket booking
- UPI payments
- Booking confirmation
- Ticket validation

**APIs:**

```javascript
// Booking (supports both /booking and /bookings prefixes)
POST   /api/bookings/create         // Create new booking (PENDING)
POST   /api/bookings/confirm        // Confirm booking (SUCCESS/PAID/FAILED/CANCELLED)
GET    /api/bookings/:id            // Get booking details
GET    /api/bookings/user/:userId   // Get user bookings
DELETE /api/bookings/:id            // Cancel booking

// Payments
POST   /api/payment/book            // Create ticket intent
POST   /api/payment/confirm         // Confirm ticket payment
POST   /api/payment/webhook         // Gateway webhook (JSON; optional HMAC verification)

// Raw webhook (Stripe-style) mounted early to capture raw body
POST   /api/bookings/webhook        // Delegates to booking confirm
```

### 4. Route Management

**Location:** `controllers/routeController.js`, `controllers/stopController.js`, `routes/routeRoutes.js`, `routes/stopRoutes.js`
**Features:**

- Route CRUD operations
- Stop management
- Schedule management
- Route optimization

**APIs:**

```javascript
GET    /api/routes                   // List active routes
GET    /api/routes/:id               // Get route + stops
GET    /api/routes/:id/stops         // Get route stops
POST   /api/routes                   // Create route (auth required)

GET    /api/stops/near?lat&lon&radius   // Nearby stops
GET    /api/stops/:id                    // Stop details
GET    /api/stops/:id/eta?routeId        // ETAs for a stop (service-backed if enabled)
GET    /api/stops/:id/schedule           // Stop schedule (mock)
```

### 5. Emergency Response System

**Location:** `controllers/sosController.js`, `routes/sosRoutes.js`, `routes/emergencyRoutes.js`
**Features:**

- SOS alerts
- Emergency contact integration
- Incident reporting
- Real-time notifications

**APIs:**

```javascript
// SOS
POST   /api/sos/alert               // Create SOS alert
GET    /api/sos/history             // Get SOS history
GET    /api/sos/contacts            // Get emergency contacts

// Emergency with audio upload
POST   /api/emergency/create-with-audio   // multipart/form-data (field: audioRecording, emergencyData JSON)
GET    /api/emergency/audio/:filename     // Serve uploaded audio
GET    /api/emergency/list                // List latest emergencies
PUT    /api/emergency/:id/status          // Update status/assignment

// Incident reports (by route)
POST   /api/report/                        // Create incident report
GET    /api/report/:routeId                // Get reports by route
```

### 6. AI Service Proxy

**Location:** `routes/aiRoutes.js`, `services/aiClient.js`, external `ai-tracker/app.py`

**APIs (proxied to AI microservice at AI_BASE_URL):**

```javascript
GET    /api/ai/status
POST   /api/ai/predict-eta
POST   /api/ai/predict-anomaly
POST   /api/ai/predict-safety
POST   /api/ai/predict-peak
POST   /api/ai/recommend
POST   /api/ai/infer
```

## 🔌 Frontend Integration Guide

### Setting up API Client

```javascript
// src/lib/api.js

import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const AuthAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  verifyPhone: (data) => api.post("/auth/verify-phone", data),
  getProfile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

export const BusAPI = {
  getActive: () => api.get("/bus/active"),
  getBus: (id) => api.get(`/bus/${id}`),
  getLocation: (id) => api.get(`/bus/${id}/location`),
  updateLocation: (data) => api.post("/bus/location/update", data),
  getETA: (busId, stopId) => api.get(`/bus/${busId}/eta/${stopId}`),
};

export const BookingAPI = {
  create: (data) => api.post("/booking/create", data),
  confirm: (data) => api.post("/booking/confirm", data),
  getBooking: (id) => api.get(`/booking/${id}`),
  getUserBookings: (userId) => api.get(`/booking/user/${userId}`),
};

export const PaymentAPI = {
  initiate: (data) => api.post("/payment/initiate", data),
  verify: (data) => api.post("/payment/verify", data),
};

export const RouteAPI = {
  getAll: () => api.get("/routes"),
  getRoute: (id) => api.get(`/routes/${id}`),
  getRouteStops: (id) => api.get(`/routes/${id}/stops`),
  getNearbyStops: (coords) => api.get("/stops/near", { params: coords }),
  getStopSchedule: (id) => api.get(`/stops/${id}/schedule`),
};

export const EmergencyAPI = {
  createSOS: (data) => api.post("/sos/alert", data),
  getSOSHistory: () => api.get("/sos/history"),
  reportIncident: (data) => api.post("/report/incident", data),
  getIncident: (id) => api.get(`/report/${id}`),
};

// WebSocket Setup
export const setupWebSocket = () => {
  const socket = io(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3000", {
    auth: {
      token: localStorage.getItem("token"),
    },
  });

  socket.on("connect", () => {
    console.log("WebSocket Connected");
  });

  return socket;
};

export default api;
```

### Usage in Components

```javascript
// Example usage in a component
import { BusAPI, setupWebSocket } from '@/lib/api';

export default function BusTracker() {
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    // Get initial bus data
    BusAPI.getActive().then(res => setBuses(res.data));

    // Setup real-time updates
    const socket = setupWebSocket();
    socket.on('bus-updates', (data) => {
      // Update bus locations in real-time
      setBuses(prev => updateBusLocations(prev, data));
    });

    return () => socket.disconnect();
  }, []);

  return (/* Your component JSX */);
}
```

## 🔧 Environment Variables

```env
# Backend
PORT=5001                           # Server port (auto-tries next ports if busy)
MONGODB_URI=mongodb://localhost:27017/bus_tracking
JWT_SECRET=your_jwt_secret
API_KEY=optional_service_api_key
DISABLE_AUTH=false                  # Set true to bypass auth in dev
CORS_ORIGIN=*                       # Allowed origin(s)
RATE_LIMIT_WINDOW_MS=900000         # 15 min
RATE_LIMIT_MAX=100                  # Max requests per window
AUTO_CANCEL_MINUTES=15              # Auto-cancel PENDING tickets after N minutes

# External services
MAPBOX_API_KEY=your_mapbox_key
SMS_API_KEY=your_sms_gateway_key
AI_BASE_URL=http://127.0.0.1:5002   # AI microservice (Flask) base URL
AI_TIMEOUT_MS=4000
PAYMENT_WEBHOOK_SECRET=optional_hmac_secret

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:5001/api
NEXT_PUBLIC_WS_URL=http://localhost:5001
NEXT_PUBLIC_AI_URL=http://localhost:5002
```

## 📦 Dependencies

Check `package.json` for full list of dependencies:

- Express
- Mongoose
- Socket.IO
- JSON Web Token
- Joi
- Axios (for external APIs)

## 🔌 WebSocket Overview

- Root namespace (default): client receives 'busLocationUpdate' when drivers/simulator POST updates.
- Driver namespace '/driver': drivers connect with Bearer token (payload.role in ['driver','admin']) and send 'gps' messages.
- Public namespace '/public': broadcasts compact 'bus:update' events scoped by city/route/stop rooms and globally.

Example client (browser):

```js
import io from 'socket.io-client';

// Default namespace
const socket = io('http://localhost:5001');
socket.on('busLocationUpdate', (payload) => console.log(payload));

// Public namespace for live map updates
const pub = io('http://localhost:5001/public');
pub.on('bus:update', (u) => console.log('bus update', u));
```

## ✅ Health and Root

- GET /           -> { message: 'Bus Tracking API is running 🚍' }
- GET /api        -> { message/status or ok: true }

## ⚠️ Notes

- Backward compatibility aliases exist: both '/api/bus' and '/api/buses', '/api/booking' and '/api/bookings', '/api/route' and '/api/routes', '/api/stop' and '/api/stops'. Prefer plural forms shown above.
- The auth '/api/auth/me' returns req.user if the request passed through `authMiddleware`. Protect routes by applying `authMiddleware` where needed.
