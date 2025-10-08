// src/lib/api.js - Enhanced API client with backend integration

import axios from "axios";
import io from "socket.io-client";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API || "http://localhost:3001/api",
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
    const errorMessage = error.response?.data?.message || error.response?.data || error.message || "Unknown error";
    console.error("API Error:", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: errorMessage
    });
    return Promise.reject(error);
  }
);

export const AuthAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getProfile: () => api.get("/auth/me"),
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
  getLocation: (busId) => api.get(`/bus/location/${busId}`),
  
  // Update bus location (for drivers/simulator)
  updateLocation: (data) => api.post("/driver/update-location", data),
  
  // Get ETA to stop
  getETA: (busId, stopLat, stopLon) => 
    api.get(`/bus/eta/${busId}`, { 
      params: { stopLat, stopLon } 
    }),
    
  // Get all buses with live locations (enhanced)
  getLiveBuses: () => api.get("/bus/live"),
};

export const BookingAPI = {
  create: (data) => api.post("/bookings/create", data),
  confirm: (data) => api.post("/bookings/confirm", data),
  getBooking: (id) => api.get(`/bookings/${id}`),
  getUserBookings: (userId) => api.get(`/bookings/user/${userId}`),
  cancel: (id) => api.delete(`/bookings/${id}`),
};

export const PaymentAPI = {
  book: (data) => api.post("/payment/book", data),
  confirm: (data) => api.post("/payment/confirm", data),
  webhook: (data) => api.post("/payment/webhook", data),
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
  reportIncident: (data) => api.post("/report", data),
  // Note: backend GET /report/:routeId returns reports for a route
  getIncident: (routeId) => api.get(`/report/${routeId}`),
  getReportsByRoute: (routeId) => api.get(`/report/${routeId}`),
  getEmergencyContacts: () => api.get("/sos/contacts"),
  // New emergency endpoints
  getEmergencyList: () => api.get("/emergency/list"),
  updateEmergencyStatus: (id, data) => api.put(`/emergency/${id}/status`, data),
  // Audio emergency endpoints
  createSOSWithAudio: async (formData) => {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const response = await fetch(`${baseURL}/emergency/create-with-audio`, {
      method: 'POST',
      body: formData,
      // Don't set Content-Type header - let the browser set it for FormData
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  },
};

// AI Service Integration
// Prefer going via backend proxy to AI microservice for consistent CORS/auth
export const AIAPI = {
  predictETA: (data) => api.post('/ai/predict-eta', data),
  predictSafety: (data) => api.post('/ai/predict-safety', data),
  detectAnomaly: (data) => api.post('/ai/predict-anomaly', data),
  checkPeakHour: (data) => api.post('/ai/predict-peak', data),
  recommend: (data) => api.post('/ai/recommend', data),
  infer: (data) => api.post('/ai/infer', data),
};

// WebSocket Setup with enhanced event handling
export const setupWebSocket = (callbacks = {}) => {
  const WS_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";
  const socket = io(WS_URL, {
    auth: {
      token: localStorage.getItem("token"),
    },
    transports: ['websocket', 'polling'], // Allow fallback to polling
  });

  // Public namespace for compact bus updates
  const pub = io(`${WS_URL}/public`, {
    transports: ['websocket', 'polling'],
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

  // Public namespace: compact bus updates
  pub.on('connect', () => {
    // No-op; could join rooms based on city/route/stop in future
  });
  pub.on('bus:update', (data) => {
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

  // ETA updates (note: backend emits 'eta:update')
  socket.on("eta:update", (data) => {
    callbacks.onETAUpdate?.(data);
  });

  // Generic error handling
  socket.on("error", (error) => {
    console.error("WebSocket Error:", error);
    callbacks.onError?.(error);
  });

  // Ensure both namespaces disconnect together
  const originalDisconnect = socket.disconnect.bind(socket);
  socket.disconnect = (...args) => {
    try { pub.disconnect(); } catch {}
    return originalDisconnect(...args);
  };

  return socket;
};

// Utility functions for data processing
export const DataUtils = {
  // Process bus location data for map display
  processBusData: (buses) => {
    return buses.map(bus => ({
      id: bus.vehicleNo || bus._id,
      position: bus.location ? [bus.location.lat, bus.location.lon] : [20.8467, 85.1021], // Default to Angul center if no location
      speed: bus.location?.speed || 0,
      heading: bus.location?.heading || 0,
      route: bus.route?.name || bus.route?.code || 'Unknown',
      status: bus.active ? 'active' : 'inactive',
      lastUpdate: bus.location?.timestamp || bus.updatedAt || null,
      nextStop: null, // Not available in current data structure
      prevStop: null, // Not available in current data structure
      distanceToStop: null, // Not available in current data structure
      capacity: bus.capacity || 0,
      vehicleNo: bus.vehicleNo,
      // Additional properties for BusDetailsCard compatibility
      driver: "Driver", // Default driver name
      currentPassengers: Math.floor(Math.random() * (bus.capacity || 40)), // Mock passenger count
      eta: "5 min", // Mock ETA
      stops: [
        { id: "1", name: "Start Station", eta: "Completed", status: "completed" },
        { id: "2", name: "Mid Point", eta: "5 min", status: "current" },
        { id: "3", name: "End Station", eta: "12 min", status: "upcoming" }
      ]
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
    if (!date) return 'N/A';
    
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return 'Invalid time';
    }
    
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(parsedDate);
  },

  // Check if bus is delayed
  isDelayed: (expectedTime, actualTime, thresholdMinutes = 5) => {
    if (!expectedTime || !actualTime) return false;
    
    const expected = new Date(expectedTime);
    const actual = new Date(actualTime);
    
    if (isNaN(expected.getTime()) || isNaN(actual.getTime())) {
      return false;
    }
    
    const diff = (actual - expected) / (1000 * 60);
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