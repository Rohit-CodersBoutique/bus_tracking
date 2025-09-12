"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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

export function GoogleMap({ height = "400px", showBusList = true }) {
  const mapRef = useRef(null)
  const [map, setMap] = useState<any | null>(null)
  const [selectedBus, setSelectedBus] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Initialize Google Maps
  useEffect(() => {
    const initMap = () => {
      if (!mapRef.current) return

      if (!window.google) {
        setError("Google Maps API failed to load")
        setIsLoading(false)
        return
      }

      // Center on Indore, MP (as mentioned in requirements)
      const center = { lat: 22.7196, lng: 75.8577 }

      const mapInstance = new window.google.maps.Map(mapRef.current, {
        zoom: 13,
        center,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      })

      setMap(mapInstance)
      setIsLoading(false)

      // Add bus markers
      mockBuses.forEach((bus) => {
        const marker = new window.google.maps.Marker({
          position: { lat: bus.lat, lng: bus.lng },
          map: mapInstance,
          title: `${bus.route} - ${bus.nextStop}`,
          icon: {
            path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 6,
            fillColor: bus.status === "on-time" ? "#4CAF50" : "#FF9800",
            fillOpacity: 1,
            strokeColor: "#FFFFFF",
            strokeWeight: 2,
            rotation: bus.heading,
          },
        })

        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div class="p-2">
              <h3 class="font-semibold text-sm">${bus.route}</h3>
              <p class="text-xs text-gray-600">Next: ${bus.nextStop}</p>
              <p class="text-xs">ETA: ${bus.eta} | ${bus.occupancy} occupancy</p>
              <span class="inline-block px-2 py-1 text-xs rounded ${
                bus.status === "on-time" ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"
              }">${bus.status}</span>
            </div>
          `,
        })

        marker.addListener("click", () => {
          infoWindow.open(mapInstance, marker)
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

            new window.google.maps.Marker({
              position: userPos,
              map: mapInstance,
              title: "Your Location",
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: "#2196F3",
                fillOpacity: 1,
                strokeColor: "#FFFFFF",
                strokeWeight: 3,
              },
            })
          },
          () => {
            console.log("Geolocation permission denied")
          },
        )
      }
    }

    // Load Google Maps script
    if (!window.google) {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
      if (!apiKey) {
        setError("Google Maps API key is not configured")
        setIsLoading(false)
        return
      }

      const script = document.createElement("script")
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      script.async = true
      script.defer = true
      script.onload = initMap
      script.onerror = () => {
        setError("Failed to load Google Maps API")
        setIsLoading(false)
      }
      document.head.appendChild(script)
    } else {
      initMap()
    }
  }, [])

  const centerOnBus = (busId) => {
    const bus = mockBuses.find((b) => b.id === busId)
    if (bus && map) {
      map.panTo({ lat: bus.lat, lng: bus.lng })
      map.setZoom(15)
      setSelectedBus(busId)
    }
  }

  const centerOnUser = () => {
    if (userLocation && map) {
      map.panTo(userLocation)
      map.setZoom(15)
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
          <p className="text-xs mt-2">Please check your Google Maps API configuration</p>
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
