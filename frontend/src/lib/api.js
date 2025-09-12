// src/lib/api.js - Enhanced API client with backend integration

import axios from "axios";
import io from "socket.io-client";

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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const AuthAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  verifyPhone: (data) => api.post("/auth/verify-phone", data),
  getProfile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

export const BusAPI = {
  // Get all active buses
  getActive: () => api.get("/bus/active"),
  
  // Get buses by route
  getBusesByRoute: (routeId) => api.get(`/bus/route/${routeId}`),
  
  // Get specific bus details
  getBus: (id) => api.get(`/bus/${id}`),
  
  // Get current location
  getLocation: (busId) => api.get(`/bus/${busId}/location`),
  
  // Update bus location (for drivers/simulator)
  updateLocation: (data) => api.post("/driver/update-location", data),
  
  // Get ETA to stop
  getETA: (busId, stopLat, stopLon) => 
    api.get(`/bus/${busId}/eta`, { 
      params: { stopLat, stopLon } 
    }),
    
  // Get all buses with live locations (enhanced)
  getLiveBuses: () => api.get("/bus/live"),
};

export const BookingAPI = {
  create: (data) => api.post("/booking/create", data),
  confirm: (data) => api.post("/booking/confirm", data),
  getBooking: (id) => api.get(`/booking/${id}`),
  getUserBookings: (userId) => api.get(`/booking/user/${userId}`),
  cancel: (id) => api.delete(`/booking/${id}`),
};

export const PaymentAPI = {
  initiate: (data) => api.post("/payment/initiate", data),
  verify: (data) => api.post("/payment/verify", data),
  getHistory: (userId) => api.get(`/payment/history/${userId}`),
};

export const RouteAPI = {
  getAll: () => api.get("/routes"),
  getRoute: (id) => api.get(`/routes/${id}`),
  getRouteStops: (id) => api.get(`/routes/${id}/stops`),
  getNearbyStops: (lat, lon, radius = 800) => 
    api.get("/stops/near", { 
      params: { lat, lon, radius } 
    }),
  getStopSchedule: (id) => api.get(`/stops/${id}/schedule`),
  getStopETA: (stopId, routeId) => 
    api.get(`/stops/${stopId}/eta`, {
      params: { routeId }
    }),
};

export const EmergencyAPI = {
  createSOS: (data) => api.post("/sos/alert", data),
  getSOSHistory: () => api.get("/sos/history"),
  reportIncident: (data) => api.post("/report/incident", data),
  getIncident: (id) => api.get(`/report/${id}`),
  getEmergencyContacts: () => api.get("/sos/contacts"),
};

// AI Service Integration
export const AIAPI = {
  predictETA: (data) => axios.post(
    `${process.env.NEXT_PUBLIC_AI_URL || "http://localhost:5002"}/predict_eta`,
    data
  ),
  predictSafety: (data) => axios.post(
    `${process.env.NEXT_PUBLIC_AI_URL || "http://localhost:5002"}/predict_safety`,
    data
  ),
  detectAnomaly: (data) => axios.post(
    `${process.env.NEXT_PUBLIC_AI_URL || "http://localhost:5002"}/predict_anomaly`,
    data
  ),
  checkPeakHour: (data) => axios.post(
    `${process.env.NEXT_PUBLIC_AI_URL || "http://localhost:5002"}/predict_peak`,
    data
  ),
  recommend: (data) => axios.post(
    `${process.env.NEXT_PUBLIC_AI_URL || "http://localhost:5002"}/recommend`,
    data
  ),
  infer: (data) => axios.post(
    `${process.env.NEXT_PUBLIC_AI_URL || "http://localhost:5002"}/infer`,
    data
  ),
};

// WebSocket Setup with enhanced event handling
export const setupWebSocket = (callbacks = {}) => {
  const socket = io(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3000", {
    auth: {
      token: localStorage.getItem("token"),
    },
    transports: ['websocket'],
  });

  socket.on("connect", () => {
    console.log("WebSocket Connected");
    callbacks.onConnect?.(socket);
  });

  socket.on("disconnect", (reason) => {
    console.log("WebSocket Disconnected:", reason);
    callbacks.onDisconnect?.(reason);
  });

  // Bus location updates from simulator
  socket.on("busLocationUpdate", (data) => {
    callbacks.onBusLocationUpdate?.(data);
  });

  // Real-time bus updates 
  socket.on("bus-updates", (data) => {
    callbacks.onBusUpdates?.(data);
  });

  // Route deviation alerts
  socket.on("route-deviation-alert", (data) => {
    callbacks.onRouteDeviation?.(data);
  });

  // Emergency alerts
  socket.on("emergency-alert", (data) => {
    callbacks.onEmergency?.(data);
  });

  // ETA updates
  socket.on("eta-update", (data) => {
    callbacks.onETAUpdate?.(data);
  });

  // Generic error handling
  socket.on("error", (error) => {
    console.error("WebSocket Error:", error);
    callbacks.onError?.(error);
  });

  return socket;
};

// Utility functions for data processing
export const DataUtils = {
  // Process bus location data for map display
  processBusData: (buses) => {
    return buses.map(bus => ({
      id: bus.bus_id || bus.id,
      position: [bus.lat, bus.lon],
      speed: bus.speed_kmh || bus.spd || 0,
      heading: bus.heading || bus.hdg || 0,
      route: bus.route_id,
      status: bus.status || 'unknown',
      lastUpdate: new Date(bus.timestamp || bus.ts),
      nextStop: bus.next_stop_id,
      prevStop: bus.prev_stop_id,
      distanceToStop: bus.distance_to_next_stop_m,
    }));
  },

  // Calculate ETA based on distance and speed
  calculateETA: (distanceMeters, speedKmh) => {
    if (speedKmh <= 0) return 0;
    const speedMs = speedKmh * (1000 / 3600);
    return Math.round(distanceMeters / speedMs / 60); // minutes
  },

  // Format time for display
  formatTime: (date) => {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date(date));
  },

  // Check if bus is delayed
  isDelayed: (expectedTime, actualTime, thresholdMinutes = 5) => {
    const diff = (new Date(actualTime) - new Date(expectedTime)) / (1000 * 60);
    return diff > thresholdMinutes;
  },
};

// Real-time data manager for React components
export class RTDataManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.socket = null;
    this.buses = new Map();
    this.routes = new Map();
    this.alerts = [];
  }

  connect() {
    this.socket = setupWebSocket({
      onBusLocationUpdate: (data) => {
        this.updateBusLocation(data);
        this.callbacks.onBusUpdate?.(data, this.buses);
      },
      onRouteDeviation: (data) => {
        this.addAlert(data);
        this.callbacks.onAlert?.(data, this.alerts);
      },
      onConnect: () => {
        this.callbacks.onConnect?.();
      },
      onDisconnect: () => {
        this.callbacks.onDisconnect?.();
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  updateBusLocation(data) {
    this.buses.set(data.busId || data.bus_id, {
      ...data,
      lastUpdate: new Date()
    });
  }

  addAlert(alert) {
    this.alerts.unshift({
      ...alert,
      timestamp: new Date(),
      id: Date.now()
    });
    
    // Keep only recent alerts
    if (this.alerts.length > 100) {
      this.alerts = this.alerts.slice(0, 100);
    }
  }

  getBuses() {
    return Array.from(this.buses.values());
  }

  getAlerts() {
    return this.alerts;
  }

  getBusById(id) {
    return this.buses.get(id);
  }
}

export default api;