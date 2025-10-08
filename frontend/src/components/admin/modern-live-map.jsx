"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import dynamic from 'next/dynamic'
import { io } from 'socket.io-client'
import { 
  MapPin, 
  Navigation, 
  RefreshCw, 
  Layers,
  Filter,
  Bus,
  Users,
  Zap,
  AlertTriangle,
  Maximize2
} from "lucide-react"

// Dynamically import Leaflet components to prevent SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
)
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
)
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
)
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
)
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
)
const CircleMarker = dynamic(
  () => import('react-leaflet').then((mod) => mod.CircleMarker),
  { ssr: false }
)

export function ModernLiveMap() {
  const mapRef = useRef(null)
  const socketRef = useRef(null)
  const [buses, setBuses] = useState({})
  const [routes, setRoutes] = useState([])
  const [alerts, setAlerts] = useState([])
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [mapFilter, setMapFilter] = useState("all")
  const [showRoutes, setShowRoutes] = useState(true)
  const [isFullScreen, setIsFullScreen] = useState(false)

  // Hyderabad coordinates  
  const center = [17.385044, 78.486671]

  useEffect(() => {
    // Load route data
    const loadRoutes = async () => {
      try {
        const response = await fetch('/api/routes')
        if (response.ok) {
          const data = await response.json()
          setRoutes(data.routes || [])
        }
      } catch (error) {
        console.error('Failed to load routes:', error)
        // Fallback mock route data for demo
        setRoutes([
          {
            name: "Route 1",
            polyline: [[17.385044, 78.486671], [17.390000, 78.490000], [17.395000, 78.495000]],
            stops: [
              { name: "Central Bus Station", lat: 17.385044, lng: 78.486671 },
              { name: "HITEC City", lat: 17.390000, lng: 78.490000 },
              { name: "Gachibowli", lat: 17.395000, lng: 78.495000 }
            ],
            color: "#3B82F6"
          }
        ])
      }
    }

    // Initialize socket connection for real-time bus data
    const initSocket = () => {
      const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001')
      socketRef.current = socket

      socket.on('connect', () => {
        console.log('Connected to simultr backend')
        setIsConnected(true)
      })

      socket.on('disconnect', () => {
        console.log('Disconnected from simultr backend')
        setIsConnected(false)
      })

      // Listen for bus telemetry updates
      socket.on('telemetry', (data) => {
        setBuses(prev => ({
          ...prev,
          [data.busId]: {
            id: data.busId,
            position: [data.lat, data.lon],
            route: data.route || 'Unknown Route',
            speed: data.speed || 0,
            heading: data.heading || 0,
            timestamp: data.timestamp || new Date().toISOString(),
            status: data.speed > 0 ? 'moving' : 'stopped',
            passengers: Math.floor(Math.random() * 40) + 5, // Mock passenger data
            capacity: 40,
            driver: `Driver ${data.busId}`,
            eta: `${Math.floor(Math.random() * 15) + 2} min`
          }
        }))
      })

      // Listen for alerts
      socket.on('alert', (alertData) => {
        setAlerts(prev => [alertData, ...prev].slice(0, 10)) // Keep last 10 alerts
      })

      return socket
    }

    loadRoutes()
    const socket = initSocket()
    setIsLoading(false)

    return () => {
      if (socket) {
        socket.disconnect()
      }
    }
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case "moving": return "#10b981" // green
      case "stopped": return "#f59e0b" // yellow  
      case "maintenance": return "#ef4444" // red
      default: return "#6b7280" // gray
    }
  }

  const getBusIcon = (status) => {
    const color = getStatusColor(status)
    return `
      <div style="
        width: 32px; 
        height: 32px; 
        border-radius: 50%; 
        border: 2px solid ${color}; 
        background: white; 
        display: flex; 
        align-items: center; 
        justify-content: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">
        <svg width="16" height="16" fill="${color}" viewBox="0 0 20 20">
          <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
          <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM4 7h12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V7z"/>
        </svg>
      </div>
    `
  }

  // Convert buses object to array for filtering
  const filteredBuses = Object.values(buses).filter(bus => {
    if (mapFilter === "all") return true
    if (mapFilter === "active") return bus.status === "moving"
    if (mapFilter === "delayed") return bus.speed < 10
    if (mapFilter === "emergency") return false // No emergency data yet
    return true
  })

  const stats = [
    { label: "Active Buses", value: Object.keys(buses).length, icon: Bus, color: "text-green-600" },
    { label: "Total Passengers", value: Object.values(buses).reduce((sum, bus) => sum + (bus.passengers || 0), 0), icon: Users, color: "text-blue-600" },
    { label: "Active Routes", value: routes.length, icon: Navigation, color: "text-purple-600" },
    { label: "Alerts", value: alerts.length, icon: AlertTriangle, color: "text-red-600" },
  ]

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Live Bus Tracking</h2>
          <p className="text-gray-600">Real-time location and status monitoring</p>
        </div>
        <div className="flex gap-2">
          <Select value={mapFilter} onValueChange={setMapFilter}>
            <SelectTrigger className="w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Buses</SelectItem>
              <SelectItem value="active">Active Only</SelectItem>
              <SelectItem value="delayed">Delayed</SelectItem>
              <SelectItem value="emergency">Emergency</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsFullScreen(!isFullScreen)}
          >
            <Maximize2 className="w-4 h-4 mr-2" />
            {isFullScreen ? 'Exit' : 'Fullscreen'}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full bg-gray-100 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Map Card */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className={`lg:col-span-3 overflow-hidden transition-all duration-300 ${
          isFullScreen ? 'fixed inset-0 z-50 rounded-none' : 'relative'
        }`}>
        <div className="p-4 border-b bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold">Live Bus Locations</h3>
              <Badge className={`ml-2 ${isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                {isConnected ? 'Live Updates' : 'No Connection'}
              </div>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className={`bg-white relative ${isFullScreen ? 'h-screen' : 'h-[600px]'}`}>
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/90">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-gray-400 animate-pulse mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700">Loading Map...</p>
                <p className="text-sm text-gray-500">Connecting to simultr...</p>
              </div>
            </div>
          ) : (
            <MapContainer
              center={center}
              zoom={13}
              scrollWheelZoom={true}
              className="w-full h-full"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              
              {/* Bus Markers */}
              {filteredBuses.map((bus) => (
                <Marker 
                  key={bus.id} 
                  position={bus.position}
                  icon={typeof window !== 'undefined' && window.L ? window.L.divIcon({
                    html: getBusIcon(bus.status),
                    className: 'custom-div-icon',
                    iconSize: [32, 32],
                    iconAnchor: [16, 16]
                  }) : undefined}
                >
                  <Popup>
                    <div className="p-2">
                      <h4 className="font-bold text-lg">{bus.id}</h4>
                      <div className="space-y-1 text-sm">
                        <div><strong>Route:</strong> {bus.route}</div>
                        <div><strong>Driver:</strong> {bus.driver}</div>
                        <div><strong>Speed:</strong> {bus.speed} km/h</div>
                        <div><strong>Status:</strong> 
                          <span className={`ml-1 px-2 py-0.5 rounded text-xs ${
                            bus.status === 'moving' ? 'bg-green-100 text-green-800' : 
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {bus.status}
                          </span>
                        </div>
                        <div><strong>Passengers:</strong> {bus.passengers}/{bus.capacity}</div>
                        <div><strong>Next Stop:</strong> {bus.eta}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          Last update: {new Date(bus.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Route Lines */}
              {showRoutes && routes.map((route, index) => (
                <Polyline
                  key={index}
                  positions={route.polyline}
                  color={route.color}
                  weight={4}
                  opacity={0.7}
                />
              ))}

              {/* Bus Stops */}
              {routes.map((route, routeIndex) => 
                route.stops?.map((stop, stopIndex) => (
                  <CircleMarker
                    key={`${routeIndex}-${stopIndex}`}
                    center={[stop.lat, stop.lng]}
                    radius={6}
                    fillColor="#3B82F6"
                    color="#1E40AF"
                    weight={2}
                    fillOpacity={0.8}
                  >
                    <Popup>
                      <div>
                        <strong>{stop.name}</strong>
                        <br />
                        <small>Bus Stop - {route.name}</small>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))
              )}
            </MapContainer>
          )}

          {/* Map Stats Overlay */}
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">{filteredBuses.length}</div>
                <div className="text-xs text-gray-600">Total</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {filteredBuses.filter(b => b.status === 'moving').length}
                </div>
                <div className="text-xs text-gray-600">Moving</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-yellow-600">
                  {filteredBuses.filter(b => b.status === 'stopped').length}
                </div>
                <div className="text-xs text-gray-600">Stopped</div>
              </div>
            </div>
          </div>

          {/* Live Status Indicator */}
          <div className="absolute top-4 right-4">
            <Badge className={isConnected ? "bg-green-500 text-white" : "bg-red-500 text-white"}>
              <div className={`w-2 h-2 bg-white rounded-full mr-2 ${isConnected ? 'animate-pulse' : ''}`} />
              {isConnected ? 'LIVE TRACKING' : 'DISCONNECTED'}
            </Badge>
          </div>
        </div>
        </Card>

        {/* Bus List Side Panel */}
        <Card className="p-4 max-h-[600px] overflow-y-auto">
          <div className="flex items-center gap-2 mb-4">
            <Bus className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold">Active Fleet</h3>
          </div>

          <div className="space-y-3">
            {filteredBuses.map((bus) => (
              <div 
                key={bus.id} 
                className="p-3 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow cursor-pointer"
                onClick={() => {
                  // Center map on bus (would need map ref)
                  console.log('Clicked bus:', bus.id)
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-medium text-sm text-gray-900">{bus.id}</div>
                    <div className="text-xs text-gray-600">{bus.route}</div>
                  </div>
                  <Badge 
                    className={`text-xs ${
                      bus.status === 'moving' ? 'bg-green-100 text-green-800' :
                      bus.status === 'stopped' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}
                  >
                    {bus.status}
                  </Badge>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Driver:</span>
                    <span className="text-gray-900">{bus.driver}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Passengers:</span>
                    <span className="text-gray-900">{bus.passengers}/{bus.capacity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Speed:</span>
                    <span className="text-gray-900">{bus.speed} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Next Stop:</span>
                    <span className="text-blue-600 font-medium">{bus.eta}</span>
                  </div>
                </div>

                {/* Capacity Bar */}
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-blue-600 h-1.5 rounded-full" 
                      style={{ width: `${(bus.passengers/bus.capacity)*100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Additional Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Layers className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Map Layers</h4>
              <p className="text-xs text-gray-600">Routes: {showRoutes ? 'Visible' : 'Hidden'}</p>
              <Button 
                size="sm" 
                variant="outline" 
                className="mt-1"
                onClick={() => setShowRoutes(!showRoutes)}
              >
                {showRoutes ? 'Hide' : 'Show'} Routes
              </Button>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Zap className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Real-time Updates</h4>
              <p className="text-xs text-gray-600">{isConnected ? 'Connected' : 'Disconnected'}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Active Alerts</h4>
              <p className="text-xs text-gray-600">{alerts.length} requiring attention</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}