'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { io } from 'socket.io-client';

// Dynamically import Leaflet components to prevent SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import('react-leaflet').then((mod) => mod.CircleMarker),
  { ssr: false }
);

// Custom bus icon component
const BusIcon = ({ isSelected = false, busType = 'regular' }) => {
  const color = isSelected ? '#ef4444' : busType === 'express' ? '#3b82f6' : '#10b981';
  return (
    <div className={`w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold`}
         style={{ backgroundColor: color }}>
      🚌
    </div>
  );
};

const UniversalBusTracker = ({ 
  mode = 'user', // 'user' or 'admin' 
  allowMultiSelect = false, // Allow selecting multiple buses (admin mode)
  onBusSelect = null, // Callback when bus is selected
  className = "",
  showSearch = true,
  showControls = true
}) => {
  const [buses, setBuses] = useState({});
  const [routes, setRoutes] = useState([]);
  const [routeData, setRouteData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [selectedBuses, setSelectedBuses] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showStops, setShowStops] = useState(true);
  const [filteredBuses, setFilteredBuses] = useState({});
  const socketRef = useRef(null);
  const mapRef = useRef(null);

  // Angul, Odisha coordinates
  const center = [20.8379, 85.0978];

  // Filter buses based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredBuses(buses);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = Object.entries(buses).reduce((acc, [busId, bus]) => {
      const busIdMatch = busId.toLowerCase().includes(query);
      const busNumberMatch = bus.bus_number?.toString().toLowerCase().includes(query);
      const routeMatch = bus.route_id?.toLowerCase().includes(query);
      const driverMatch = bus.driver_name?.toLowerCase().includes(query);
      
      if (busIdMatch || busNumberMatch || routeMatch || driverMatch) {
        acc[busId] = bus;
      }
      return acc;
    }, {});

    setFilteredBuses(filtered);
  }, [buses, searchQuery]);

  // Load routes and initial data
  useEffect(() => {
    const loadRoutes = async () => {
      try {
        // Load route data from API
        const routeResponse = await fetch('/api/routes');
        if (routeResponse.ok) {
          const routeJson = await routeResponse.json();
          setRouteData(routeJson.routes || []);
        } else {
          // Fallback route data for Angul
          setRouteData([
            {
              route_id: "route_1",
              polyline: [
                [20.8379, 85.0978],  // Angul Bus Stand
                [20.8405, 85.1030],  // College Chowk  
                [20.8480, 85.1060],  // Station Road
                [20.8420, 85.1150],  // Talcher Road Crossing
                [20.8350, 85.1300]   // Industrial Estate
              ],
              stops: [
                {id: "stop_1", name: "Angul Bus Stand", lat: 20.8379, lon: 85.0978},
                {id: "stop_2", name: "College Chowk", lat: 20.8405, lon: 85.1030},
                {id: "stop_3", name: "Station Road", lat: 20.8480, lon: 85.1060},
                {id: "stop_4", name: "Talcher Road Crossing", lat: 20.8420, lon: 85.1150},
                {id: "stop_5", name: "Industrial Estate", lat: 20.8350, lon: 85.1300}
              ]
            }
          ]);
        }

        // Load bus data from backend
        const backendUrl = process.env.NEXT_PUBLIC_TELEMETRY_API || 'http://localhost:3001';
        const busResponse = await fetch(`${backendUrl}/api/buses`);
        if (busResponse.ok) {
          const busData = await busResponse.json();
          setRoutes(busData);
        }
      } catch (error) {
        console.error('Error loading routes:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadRoutes();
  }, []);

  // Socket.IO connection
  useEffect(() => {
    const backendUrl = process.env.NEXT_PUBLIC_TELEMETRY_API || 'http://localhost:3001';
    
    socketRef.current = io(backendUrl, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to telemetry backend');
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from telemetry backend');
    });

    socketRef.current.on('telemetry', (data) => {
      setBuses(prevBuses => ({
        ...prevBuses,
        [data.bus_id]: {
          ...prevBuses[data.bus_id],
          ...data,
          last_updated: new Date().toISOString()
        }
      }));
    });

    socketRef.current.on('alert', (alert) => {
      setAlerts(prevAlerts => [alert, ...prevAlerts.slice(0, 49)]); // Keep last 50 alerts
      console.log('Alert received:', alert);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Handle bus selection
  const handleBusSelect = useCallback((busId, busData) => {
    if (mode === 'user' || !allowMultiSelect) {
      setSelectedBus(busId);
      setSelectedBuses(new Set([busId]));
    } else {
      const newSelected = new Set(selectedBuses);
      if (newSelected.has(busId)) {
        newSelected.delete(busId);
      } else {
        newSelected.add(busId);
      }
      setSelectedBuses(newSelected);
      if (newSelected.size === 1) {
        setSelectedBus(Array.from(newSelected)[0]);
      } else {
        setSelectedBus(null);
      }
    }
    
    if (onBusSelect) {
      onBusSelect(busId, busData, Array.from(selectedBuses));
    }

    // Center map on selected bus
    if (mapRef.current && busData.latitude && busData.longitude) {
      mapRef.current.setView([busData.latitude, busData.longitude], 15);
    }
  }, [mode, allowMultiSelect, selectedBuses, onBusSelect]);

  // Get bus icon component
  const getBusMarker = useCallback((busId, bus) => {
    const L = require('leaflet');
    const isSelected = selectedBuses.has(busId);
    
    const iconHtml = `
      <div style="
        width: 24px; 
        height: 24px; 
        background-color: ${isSelected ? '#ef4444' : bus.bus_type === 'express' ? '#3b82f6' : '#10b981'};
        border: 2px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">🚌</div>
    `;
    
    return L.divIcon({
      html: iconHtml,
      className: 'custom-bus-icon',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  }, [selectedBuses]);

  if (!isLoaded) {
    return (
      <div className={`flex items-center justify-center h-96 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full ${className}`}>
      {/* Search and Controls */}
      {(showSearch || showControls) && (
        <div className="bg-white border-b p-4 space-y-3">
          {showSearch && (
            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search buses by ID, number, route, or driver..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {mode === 'admin' && (
                <span className="text-sm text-gray-600">
                  {selectedBuses.size} selected
                </span>
              )}
            </div>
          )}

          {showControls && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={showRoutes}
                    onChange={(e) => setShowRoutes(e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Show Routes</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={showStops}
                    onChange={(e) => setShowStops(e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Show Stops</span>
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
                <span className="text-sm text-gray-500">
                  ({Object.keys(filteredBuses).length} buses)
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Map Container */}
      <div className="relative" style={{ height: showSearch || showControls ? 'calc(100% - 120px)' : '100%' }}>
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {/* Route polylines */}
          {showRoutes && routeData.map((route) => (
            <Polyline
              key={route.route_id}
              positions={route.polyline}
              color="#3b82f6"
              weight={4}
              opacity={0.7}
            />
          ))}

          {/* Bus stops */}
          {showStops && routeData.flatMap(route => route.stops || []).map((stop) => (
            <CircleMarker
              key={stop.id}
              center={[stop.lat, stop.lon]}
              radius={6}
              fillColor="#fbbf24"
              color="#white"
              weight={2}
              opacity={1}
              fillOpacity={0.8}
            >
              <Popup>
                <div className="text-center">
                  <h3 className="font-semibold">{stop.name}</h3>
                  <p className="text-sm text-gray-600">Bus Stop</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Bus markers */}
          {Object.entries(filteredBuses).map(([busId, bus]) => {
            if (!bus.latitude || !bus.longitude) return null;
            
            return (
              <Marker
                key={busId}
                position={[bus.latitude, bus.longitude]}
                icon={getBusMarker(busId, bus)}
                eventHandlers={{
                  click: () => handleBusSelect(busId, bus),
                }}
              >
                <Popup>
                  <div className="min-w-48">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">Bus #{bus.bus_number || busId}</h3>
                      {selectedBuses.has(busId) && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          Selected
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Route:</span> {bus.route_id}</p>
                      <p><span className="font-medium">Driver:</span> {bus.driver_name || 'N/A'}</p>
                      <p><span className="font-medium">Speed:</span> {bus.speed || 0} km/h</p>
                      <p><span className="font-medium">Capacity:</span> {bus.passenger_count || 0}/{bus.capacity || 50}</p>
                      <p><span className="font-medium">Status:</span> 
                        <span className={`ml-1 px-2 py-0.5 rounded text-xs ${
                          bus.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {bus.status || 'unknown'}
                        </span>
                      </p>
                      {bus.last_updated && (
                        <p className="text-xs text-gray-500">
                          Updated: {new Date(bus.last_updated).toLocaleTimeString()}
                        </p>
                      )}
                    </div>

                    {mode === 'admin' && (
                      <button
                        onClick={() => handleBusSelect(busId, bus)}
                        className="w-full mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                      >
                        {selectedBuses.has(busId) ? 'Deselect' : 'Select'} Bus
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Alerts panel for admin mode */}
        {mode === 'admin' && alerts.length > 0 && (
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 max-w-sm max-h-48 overflow-y-auto">
            <h4 className="font-semibold text-red-600 mb-2">⚠️ Recent Alerts</h4>
            <div className="space-y-2">
              {alerts.slice(0, 5).map((alert, index) => (
                <div key={index} className="text-xs bg-red-50 p-2 rounded border border-red-200">
                  <p className="font-medium">{alert.type}</p>
                  <p className="text-gray-600">{alert.message}</p>
                  <p className="text-gray-500">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UniversalBusTracker;