"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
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

export function ModernLiveMap() {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mapFilter, setMapFilter] = useState("all")
  const [isFullScreen, setIsFullScreen] = useState(false)
  
  const [liveBuses] = useState([
    {
      id: "OD-05-AB-1234",
      route: "Route 15A",
      position: [20.8467, 85.1021],
      passengers: 23,
      capacity: 40,
      status: "moving",
      speed: 45,
      driver: "Ram Kumar",
      nextStop: "City Mall",
      eta: "3 min"
    },
    {
      id: "OD-05-CD-5678",
      route: "Route 22B",
      position: [20.8500, 85.1050],
      passengers: 35,
      capacity: 40,
      status: "stopped",
      speed: 0,
      driver: "Sita Devi",
      nextStop: "Government College",
      eta: "Boarding"
    },
    {
      id: "OD-05-EF-9012",
      route: "Route 8C",
      position: [20.8400, 85.0980],
      passengers: 18,
      capacity: 35,
      status: "moving",
      speed: 38,
      driver: "Ravi Patel",
      nextStop: "University Gate",
      eta: "7 min"
    },
    {
      id: "OD-05-GH-3456",
      route: "Route 12D",
      position: [20.8520, 85.1100],
      passengers: 28,
      capacity: 40,
      status: "maintenance",
      speed: 0,
      driver: "Amit Singh",
      nextStop: "Service Center",
      eta: "N/A"
    }
  ])

  useEffect(() => {
    if (mapRef.current && !mapInstance.current) {
      initializeMap()
    }
  }, [])

  const initializeMap = async () => {
    try {
      setIsLoading(true)
      
      const L = (await import('leaflet')).default
      
      const map = L.map(mapRef.current, {
        center: [20.8467, 85.1021],
        zoom: 13,
        zoomControl: true,
        attributionControl: false
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map)

      mapInstance.current = map
      addBusMarkers(map, L)
      setIsLoading(false)
    } catch (error) {
      console.error('Error initializing map:', error)
      setIsLoading(false)
    }
  }

  const addBusMarkers = (map, L) => {
    liveBuses.forEach(bus => {
      const getStatusColor = (status) => {
        switch (status) {
          case "moving": return "#10b981" // green
          case "stopped": return "#f59e0b" // yellow
          case "maintenance": return "#ef4444" // red
          default: return "#6b7280" // gray
        }
      }

      const busIcon = L.divIcon({
        className: 'custom-bus-marker',
        html: `
          <div class="relative">
            <div class="w-10 h-10 bg-white rounded-full border-2 shadow-lg flex items-center justify-center" style="border-color: ${getStatusColor(bus.status)}">
              <svg class="w-5 h-5" style="color: ${getStatusColor(bus.status)}" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM4 7h12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V7z"/>
              </svg>
            </div>
            <div class="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <span class="text-xs font-bold text-white">${bus.passengers}</span>
            </div>
            ${bus.status === "moving" ? '<div class="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>' : ''}
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      })

      L.marker(bus.position, { icon: busIcon })
        .addTo(map)
        .bindPopup(`
          <div class="p-4 min-w-64">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-bold text-lg">${bus.id}</h3>
              <span class="px-2 py-1 text-xs font-medium rounded-full" 
                    style="background-color: ${getStatusColor(bus.status)}20; color: ${getStatusColor(bus.status)}">
                ${bus.status.toUpperCase()}
              </span>
            </div>
            
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">Route:</span>
                <span class="font-medium">${bus.route}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Driver:</span>
                <span class="font-medium">${bus.driver}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Passengers:</span>
                <span class="font-medium">${bus.passengers}/${bus.capacity}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Speed:</span>
                <span class="font-medium">${bus.speed} km/h</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Next Stop:</span>
                <span class="font-medium">${bus.nextStop}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">ETA:</span>
                <span class="font-medium text-blue-600">${bus.eta}</span>
              </div>
            </div>
            
            <div class="mt-3 pt-3 border-t border-gray-200">
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-blue-600 h-2 rounded-full" style="width: ${(bus.passengers/bus.capacity)*100}%"></div>
              </div>
              <div class="text-xs text-gray-600 mt-1 text-center">
                ${Math.round((bus.passengers/bus.capacity)*100)}% Capacity
              </div>
            </div>
          </div>
        `)
    })
  }

  const handleRefresh = () => {
    if (mapInstance.current) {
      console.log('Refreshing map data...')
      // Re-add markers with updated data
      mapInstance.current.eachLayer(layer => {
        if (layer.options && layer.options.icon) {
          mapInstance.current.removeLayer(layer)
        }
      })
      addBusMarkers(mapInstance.current, window.L || require('leaflet'))
    }
  }

  const filteredBuses = liveBuses.filter(bus => {
    if (mapFilter === "all") return true
    if (mapFilter === "moving") return bus.status === "moving"
    if (mapFilter === "stopped") return bus.status === "stopped"
    if (mapFilter === "maintenance") return bus.status === "maintenance"
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Live Fleet Map</h2>
                <p className="text-sm text-gray-600">Real-time bus locations and status</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="text-sm font-medium">Moving</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <span className="text-sm font-medium">Stopped</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <span className="text-sm font-medium">Maintenance</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Select value={mapFilter} onValueChange={setMapFilter}>
              <SelectTrigger className="w-32">
                <Filter className="w-4 h-4 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Buses</SelectItem>
                <SelectItem value="moving">Moving</SelectItem>
                <SelectItem value="stopped">Stopped</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="w-4 h-4 mr-1" />
              Refresh
            </Button>

            <Button variant="outline" size="sm" onClick={() => setIsFullScreen(true)}>
              <Maximize2 className="w-4 h-4 mr-1" />
              Full Screen
            </Button>
          </div>
        </div>
      </Card>

      {/* Map and Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Map */}
        <Card className="lg:col-span-3 overflow-hidden">
          <div className="relative h-[600px]">
            <div 
              ref={mapRef} 
              className="w-full h-full"
            />
            
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/90">
                <div className="text-center">
                  <MapPin className="w-12 h-12 text-gray-400 animate-pulse mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-700">Loading Map...</p>
                  <p className="text-sm text-gray-500">Fetching live bus locations</p>
                </div>
              </div>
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
              <Badge className="bg-green-500 text-white">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse mr-2" />
                LIVE TRACKING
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
                  if (mapInstance.current) {
                    mapInstance.current.setView(bus.position, 16)
                  }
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
    </div>
  )
}