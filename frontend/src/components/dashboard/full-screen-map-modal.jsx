"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { 
  MapPin, 
  Navigation, 
  X,
  RefreshCw,
  Bus,
  Users,
  ChevronLeft,
  ChevronRight
} from "lucide-react"

export default function FullScreenMapModal({ isOpen, onClose }) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const [isLoading, setIsLoading] = useState(true)
  const [liveBuses, setLiveBuses] = useState([])
  const [selectedBus, setSelectedBus] = useState(null)

  // Mock live bus data - Updated to Angul, Odisha area
  const mockBuses = [
    {
      id: "OD-05-AB-1234",
      route: "Angul - Bhubaneswar",
      position: [20.8467, 85.1021], // Angul
      passengers: 23,
      capacity: 40,
      status: "in-transit",
      nextStop: "Chhendipada",
      eta: "2 min",
      speed: 45
    },
    {
      id: "OD-05-CD-5678",
      route: "City Center Loop",
      position: [20.8500, 85.1050], // Angul area
      passengers: 35,
      capacity: 40,
      status: "boarding",
      nextStop: "Government College",
      eta: "Arrived",
      speed: 0
    },
    {
      id: "OD-05-EF-9012",
      route: "University - Mall",
      position: [20.8400, 85.0980], // Angul area
      passengers: 18,
      capacity: 35,
      status: "in-transit",
      nextStop: "Station Road",
      eta: "5 min",
      speed: 38
    }
  ]

  useEffect(() => {
    if (isOpen && mapRef.current) {
      // Always initialize when modal opens
      const timeoutId = setTimeout(() => {
        initializeMap()
      }, 100) // Small delay to ensure DOM is ready
      
      return () => clearTimeout(timeoutId)
    }
    
    // Cleanup when modal closes
    if (!isOpen && mapInstance.current) {
      mapInstance.current.remove()
      mapInstance.current = null
    }
  }, [isOpen])

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scrolling when modal is open
      document.body.style.overflow = 'hidden'
      return () => {
        document.removeEventListener('keydown', handleEscape)
        document.body.style.overflow = 'unset'
      }
    }
  }, [isOpen, onClose])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [])

  const initializeMap = async () => {
    try {
      setIsLoading(true)
      
      // Clean up existing map instance
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
      
      // Dynamic import of Leaflet
      const L = (await import('leaflet')).default
      
      // Initialize map
      const map = L.map(mapRef.current, {
        center: [20.8467, 85.1021], // Angul center
        zoom: 13,
        zoomControl: true,
        attributionControl: false
      })

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map)

      mapInstance.current = map

      // Add bus markers
      addBusMarkers(map, L)
      setLiveBuses(mockBuses)
      
      setIsLoading(false)
    } catch (error) {
      console.error('Error initializing map:', error)
      setIsLoading(false)
    }
  }

  const addBusMarkers = (map, L) => {
    mockBuses.forEach(bus => {
      // Custom bus icon
      const busIcon = L.divIcon({
        className: 'custom-bus-marker',
        html: `<div class="relative">
          <div class="w-8 h-8 bg-teal-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
            <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM4 7h12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V7z"/>
            </svg>
          </div>
          <div class="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border border-white animate-pulse"></div>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      })

      // Add marker
      const marker = L.marker(bus.position, { icon: busIcon })
        .addTo(map)
        .bindPopup(`
          <div class="p-2 min-w-48">
            <div class="font-semibold text-sm">${bus.id}</div>
            <div class="text-xs text-gray-600 mb-2">${bus.route}</div>
            <div class="space-y-1 text-xs">
              <div class="flex justify-between">
                <span>Passengers:</span>
                <span>${bus.passengers}/${bus.capacity}</span>
              </div>
              <div class="flex justify-between">
                <span>Next Stop:</span>
                <span class="font-medium">${bus.nextStop}</span>
              </div>
              <div class="flex justify-between">
                <span>ETA:</span>
                <span class="text-teal-600 font-medium">${bus.eta}</span>
              </div>
              <div class="flex justify-between">
                <span>Speed:</span>
                <span>${bus.speed} km/h</span>
              </div>
            </div>
          </div>
        `)

      marker.on('click', () => {
        setSelectedBus(bus)
      })
    })
  }

  const handleRefresh = () => {
    if (mapInstance.current) {
      // Simulate data refresh
      console.log('Refreshing map data...')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm">
      <div className="absolute inset-4 bg-white rounded-lg overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Live Bus Tracking</h2>
              <p className="text-sm text-gray-600">Real-time bus locations and status</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Map and Sidebar Container */}
        <div className="flex-1 flex">
          {/* Map */}
          <div className="flex-1 relative">
            <div 
              ref={mapRef} 
              className="w-full h-full bg-gray-100"
            />
            
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="text-center text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-4 animate-pulse" />
                  <p className="text-lg font-medium">Loading map...</p>
                  <p className="text-sm">Please wait while we fetch bus locations</p>
                </div>
              </div>
            )}

            {/* Live Status Indicator */}
            <div className="absolute top-4 left-4">
              <Badge className="bg-teal-500 text-white">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse mr-2" />
                LIVE TRACKING
              </Badge>
            </div>

            {/* Map Controls */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                className="bg-white shadow-lg"
                onClick={() => mapInstance.current?.setView([20.8467, 85.1021], 13)}
              >
                <Navigation className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-80 bg-gray-50 border-l flex flex-col">
            <div className="p-4 border-b bg-white">
              <h3 className="font-semibold text-gray-900 mb-2">Active Buses</h3>
              <div className="text-sm text-gray-600">
                {liveBuses.length} buses online
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {liveBuses.map((bus) => (
                <div 
                  key={bus.id} 
                  className={`p-4 border-b hover:bg-white cursor-pointer transition-colors ${
                    selectedBus?.id === bus.id ? 'bg-white border-l-4 border-l-teal-500' : ''
                  }`}
                  onClick={() => setSelectedBus(bus)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-medium text-gray-900">{bus.id}</div>
                      <div className="text-sm text-gray-600">{bus.route}</div>
                    </div>
                    <Badge 
                      className={
                        bus.status === 'in-transit' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }
                    >
                      {bus.status === 'in-transit' ? 'Moving' : 'Stopped'}
                    </Badge>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Users className="w-3 h-3 text-gray-400" />
                      <span className="text-gray-600">
                        {bus.passengers}/{bus.capacity} passengers
                      </span>
                      <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-teal-500 h-1.5 rounded-full"
                          style={{ width: `${(bus.passengers / bus.capacity) * 100}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-between text-gray-600">
                      <span>Next: {bus.nextStop}</span>
                      <span className="font-medium text-teal-600">{bus.eta}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}