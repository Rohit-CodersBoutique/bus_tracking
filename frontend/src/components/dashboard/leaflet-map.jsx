"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { MapPin, Navigation, Zap, Users, Clock } from "lucide-react"

// Mock bus data - in real app this would come from API
const mockBuses = [
  {
    id: "BUS001",
    route: "Route 15A",
    lat: 22.7196,
    lng: 75.8577,
    heading: 45,
    speed: 25,
    occupancy: "Low",
    eta: "5 min",
    status: "on-time",
    nextStop: "City Mall",
  },
  {
    id: "BUS002",
    route: "Route 22B",
    lat: 22.728,
    lng: 75.8573,
    heading: 180,
    speed: 15,
    occupancy: "Medium",
    eta: "12 min",
    status: "delayed",
    nextStop: "Main Station",
  },
  {
    id: "BUS003",
    route: "Route 8C",
    lat: 22.7156,
    lng: 75.8648,
    heading: 270,
    speed: 30,
    occupancy: "High",
    eta: "3 min",
    status: "on-time",
    nextStop: "University Gate",
  },
]


export function LeafletMap({ height = "400px", showBusList = true }) {
  const mapRef = useRef(null)
  const [map, setMap] = useState(null)
  const [selectedBus, setSelectedBus] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Initialize Leaflet Map
  useEffect(() => {
    const initMap = () => {
      if (!mapRef.current || !window.L) return

      try {
        // Center on Indore, MP (as mentioned in requirements)
        const center = [22.7196, 75.8577]

        const mapInstance = window.L.map(mapRef.current).setView(center, 13)

        // Add OpenStreetMap tiles
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(mapInstance)

        setMap(mapInstance)
        setIsLoading(false)

        // Custom bus icon
        const busIcon = window.L.divIcon({
          html: `<div style="
            width: 20px; 
            height: 20px; 
            background: #4CAF50; 
            border: 2px solid white; 
            border-radius: 50%; 
            display: flex; 
            align-items: center; 
            justify-content: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">🚌</div>`,
          className: "custom-bus-marker",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })

        const delayedBusIcon = window.L.divIcon({
          html: `<div style="
            width: 20px; 
            height: 20px; 
            background: #FF9800; 
            border: 2px solid white; 
            border-radius: 50%; 
            display: flex; 
            align-items: center; 
            justify-content: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">🚌</div>`,
          className: "custom-bus-marker",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })

        // Add bus markers
        mockBuses.forEach((bus) => {
          const marker = window.L.marker([bus.lat, bus.lng], {
            icon: bus.status === "on-time" ? busIcon : delayedBusIcon,
          }).addTo(mapInstance)

          const popupContent = `
            <div class="p-2 min-w-[200px]">
              <h3 class="font-semibold text-sm mb-1">${bus.route}</h3>
              <p class="text-xs text-gray-600 mb-1">Next: ${bus.nextStop}</p>
              <p class="text-xs mb-2">ETA: ${bus.eta} | ${bus.occupancy} occupancy</p>
              <span class="inline-block px-2 py-1 text-xs rounded ${
                bus.status === "on-time" ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"
              }">${bus.status}</span>
            </div>
          `

          marker.bindPopup(popupContent)

          marker.on("click", () => {
            setSelectedBus(bus.id)
          })
        })

        // Get user location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const userPos = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              }
              setUserLocation(userPos)

              const userIcon = window.L.divIcon({
                html: `<div style="
                  width: 16px; 
                  height: 16px; 
                  background: #2196F3; 
                  border: 3px solid white; 
                  border-radius: 50%;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                "></div>`,
                className: "custom-user-marker",
                iconSize: [22, 22],
                iconAnchor: [11, 11],
              })

              window.L.marker([userPos.lat, userPos.lng], { icon: userIcon })
                .addTo(mapInstance)
                .bindPopup("Your Location")
            },
            () => {
              console.log("Geolocation permission denied")
            },
          )
        }
      } catch (err) {
        setError("Failed to initialize map")
        setIsLoading(false)
      }
    }

    // Wait for Leaflet to load
    const checkLeaflet = () => {
      if (window.L) {
        initMap()
      } else {
        setTimeout(checkLeaflet, 100)
      }
    }

    checkLeaflet()
  }, [])

  const centerOnBus = (busId) => {
    const bus = mockBuses.find((b) => b.id === busId)
    if (bus && map) {
      map.setView([bus.lat, bus.lng], 15)
      setSelectedBus(busId)
    }
  }

  const centerOnUser = () => {
    if (userLocation && map) {
      map.setView([userLocation.lat, userLocation.lng], 15)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "on-time":
        return "bg-primary text-primary-foreground"
      case "delayed":
        return "bg-chart-4 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getOccupancyColor = (occupancy) => {
    switch (occupancy) {
      case "Low":
        return "text-primary"
      case "Medium":
        return "text-chart-4"
      case "High":
        return "text-destructive"
      default:
        return "text-muted-foreground"
    }
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <div className="text-muted-foreground">
          <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm">{error}</p>
          <p className="text-xs mt-2">Map failed to load</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 bg-muted/50 flex items-center justify-center z-10">
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-4 h-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
                Loading map...
              </div>
            </div>
          )}

          <div ref={mapRef} style={{ height }} className="w-full bg-muted" />

          {/* Map controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <Button size="sm" variant="secondary" onClick={centerOnUser} className="shadow-lg" disabled={!userLocation}>
              <Navigation className="w-4 h-4" />
            </Button>
          </div>

          {/* Live indicator */}
          <div className="absolute top-4 left-4">
            <div className="flex items-center gap-2 bg-card/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-sm font-medium">Live Tracking</span>
            </div>
          </div>
        </div>
      </Card>

      {showBusList && (
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Live Buses ({mockBuses.length})
            </h3>
          </div>

          <div className="space-y-3">
            {mockBuses.map((bus) => (
              <div
                key={bus.id}
                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedBus === bus.id ? "bg-primary/5 border-primary/20" : "bg-muted/30 hover:bg-muted/50"
                }`}
                onClick={() => centerOnBus(bus.id)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{bus.route}</span>
                    <Badge className={`text-xs ${getStatusColor(bus.status)}`}>{bus.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Next: {bus.nextStop}
                  </p>
                </div>

                <div className="text-right space-y-1">
                  <div className="flex items-center gap-1 text-sm">
                    <Clock className="w-3 h-3" />
                    <span>{bus.eta}</span>
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${getOccupancyColor(bus.occupancy)}`}>
                    <Users className="w-3 h-3" />
                    <span>{bus.occupancy}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
