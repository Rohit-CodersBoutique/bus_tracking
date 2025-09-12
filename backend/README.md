# Bus Tracking System Backend

A robust backend system for real-time bus tracking, booking management, and emergency response.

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

**Location:** `controllers/authController.js`, `middlewares/auth.js`
**Features:**

- User registration with phone verification
- JWT-based authentication
- Role-based access control (Admin, Driver, User)

**APIs:**

```javascript
POST / api / auth / register; // Register new user
POST / api / auth / login; // Login user
POST / api / auth / verify - phone; // Verify phone OTP
GET / api / auth / profile; // Get user profile
PUT / api / auth / profile; // Update profile
```

### 2. Real-time Bus Tracking

**Location:** `controllers/busController.js`, `sockets/driverSocket.js`
**Features:**

- Live GPS tracking
- Real-time location updates
- ETA calculations
- Crowd estimates

**APIs:**

```javascript
GET    /api/bus/active              // Get all active buses
GET    /api/bus/:id                 // Get specific bus details
GET    /api/bus/:id/location        // Get current location
POST   /api/bus/location/update     // Update bus location (drivers)
GET    /api/bus/:id/eta/:stopId     // Get ETA to stop
WebSocket: 'bus-updates'            // Real-time location updates
```

### 3. Booking System

**Location:** `controllers/bookingController.js`, `controllers/paymentController.js`
**Features:**

- Ticket booking
- UPI payments
- Booking confirmation
- Ticket validation

**APIs:**

```javascript
POST   /api/booking/create          // Create new booking
POST   /api/booking/confirm         // Confirm booking
GET    /api/booking/:id             // Get booking details
GET    /api/booking/user/:userId    // Get user bookings
POST   /api/payment/initiate        // Start payment
POST   /api/payment/verify          // Verify payment
```

### 4. Route Management

**Location:** `controllers/routeController.js`, `controllers/stopController.js`
**Features:**

- Route CRUD operations
- Stop management
- Schedule management
- Route optimization

**APIs:**

```javascript
GET    /api/routes                  // List all routes
GET    /api/routes/:id              // Get route details
GET    /api/routes/:id/stops        // Get route stops
GET    /api/stops/near              // Get nearby stops
GET    /api/stops/:id/schedule      // Get stop schedule
```

### 5. Emergency Response System

**Location:** `controllers/sosController.js`, `services/safetyService.js`
**Features:**

- SOS alerts
- Emergency contact integration
- Incident reporting
- Real-time notifications

**APIs:**

```javascript
POST   /api/sos/alert              // Create SOS alert
GET    /api/sos/history            // Get SOS history
POST   /api/report/incident        // Report incident
GET    /api/report/:id             // Get incident details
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
PORT=3000
MONGODB_URI=mongodb://localhost:27017/bus_tracking
JWT_SECRET=your_jwt_secret
MAPBOX_API_KEY=your_mapbox_key
SMS_API_KEY=your_sms_gateway_key

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_WS_URL=ws://localhost:3000
```

## 📦 Dependencies

Check `package.json` for full list of dependencies:

- Express
- Mongoose
- Socket.IO
- JSON Web Token
- Joi
- Axios (for external APIs)
