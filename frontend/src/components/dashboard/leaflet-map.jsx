"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { MapPin, Navigation, Zap, Users, Clock, AlertTriangle } from "lucide-react"
import { BusAPI, setupWebSocket, DataUtils } from "../../lib/api"

export function LeafletMap({ height = "400px", showBusList = true, center = [20.8467, 85.1021] }) {
  const mapRef = useRef(null)
  const inititalizedRef = useRef(false)
  const isInitializingRef = useRef(false)
  const [map, setMap] = useState(null)
  const [selectedBus, setSelectedBus] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [buses, setBuses] = useState([])
  const [alerts, setAlerts] = useState([])
  const [socket, setSocket] = useState(null)
  const markersRef = useRef(new Map())

  // Fetch initial bus data
  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const response = await BusAPI.getLiveBuses() // Get all active buses with locations
        setBuses(DataUtils.processBusData(response.data))
      } catch (error) {
        console.error('Failed to fetch buses:', error)
        // Continue with empty buses array for demo
        setBuses([])
      }
    }
    fetchBuses()
  }, [])

  // Setup WebSocket for real-time updates
  useEffect(() => {
    const ws = setupWebSocket({
      onBusLocationUpdate: (data) => {
        setBuses(prev => {
          const updated = [...prev]
          const index = updated.findIndex(bus => bus.id === data.busId)
          
          if (index !== -1) {
            updated[index] = {
              ...updated[index],
              position: [data.lat, data.lon],
              speed: data.speed_kmh || 0,
              heading: data.heading || 0,
              lastUpdate: new Date(),
              status: data.status || 'moving',
              nextStop: data.next_stop_id,
              distanceToStop: data.distance_to_next_stop_m
            }
          } else {
            // New bus
            updated.push({
              id: data.busId,
              position: [data.lat, data.lon],
              speed: data.speed_kmh || 0,
              heading: data.heading || 0,
              route: data.route_id,
              status: data.status || 'moving',
              lastUpdate: new Date(),
              nextStop: data.next_stop_id,
              distanceToStop: data.distance_to_next_stop_m
            })
          }
          return updated
        })
      },
      onRouteDeviation: (alert) => {
        setAlerts(prev => [{
          ...alert,
          id: Date.now(),
          timestamp: new Date()
        }, ...prev.slice(0, 9)]) // Keep only 10 recent alerts
      }
    })
    
    setSocket(ws)
    return () => ws?.disconnect()
  }, [])

  const addBusMarker = useCallback(async (bus) => {
    if (!map || !bus.position) return null

    try {
      // Get Leaflet instance (should be available by now)
      const L = (await import('leaflet')).default

      // Determine bus status and color
      const isDelayed = DataUtils.isDelayed(
        new Date(Date.now() + 5 * 60000), // Expected time (5 min from now)
        bus.lastUpdate,
        3 // 3 minute threshold
      )
      
      const hasAlert = alerts.some(alert => alert.bus_id === bus.id)
      
      let color = '#4CAF50' // Green for on-time
      let emoji = '🚌'
      
      if (hasAlert) {
        color = '#FF5722' // Red for alerts
        emoji = '⚠️'
      } else if (isDelayed) {
        color = '#FF9800' // Orange for delayed
      } else if (bus.speed < 5) {
        color = '#2196F3' // Blue for stopped/slow
      }

      const busIcon = L.divIcon({
        html: `<div style="
          width: 24px; 
          height: 24px; 
          background: ${color}; 
          border: 2px solid white; 
          border-radius: 50%; 
          display: flex; 
          align-items: center; 
          justify-content: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          transform: rotate(${bus.heading || 0}deg);
          font-size: 12px;
        ">${emoji}</div>`,
        className: "custom-bus-marker",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })

      const marker = L.marker(bus.position, { icon: busIcon }).addTo(map)

      // Enhanced popup with real-time data
      const eta = bus.distanceToStop && bus.speed > 0 
        ? DataUtils.calculateETA(bus.distanceToStop, bus.speed)
        : 'N/A'

      const popupContent = `
        <div class="p-3 min-w-[220px]">
          <h3 class="font-semibold text-sm mb-2">Bus ${bus.id}</h3>
          <div class="space-y-1 text-xs text-gray-600">
          <p><strong>Route:</strong> ${bus.route || 'Unknown'}</p>
          <p><strong>Next Stop:</strong> ${bus.nextStop || 'Unknown'}</p>
          <p><strong>Speed:</strong> ${bus.speed.toFixed(1)} km/h</p>
          <p><strong>ETA:</strong> ${eta} min</p>
          <p><strong>Status:</strong> ${bus.status}</p>
          <p><strong>Last Update:</strong> ${DataUtils.formatTime(bus.lastUpdate)}</p>
        </div>
        ${hasAlert ? `
          <div class="mt-2 p-2 bg-red-50 border border-red-200 rounded">
            <p class="text-xs text-red-700">🚨 Route Deviation Alert</p>
          </div>
        ` : ''}
      </div>
    `

      marker.bindPopup(popupContent)

      marker.on("click", () => {
        setSelectedBus(bus.id)
      })

      return marker
    } catch (error) {
      console.error('Error creating bus marker:', error)
      return null
    }
  }, [map, alerts])

  // Update map markers when buses change
  useEffect(() => {
    if (!map) return
    
    // Clear existing markers
    markersRef.current.forEach(marker => {
      map.removeLayer(marker)
    })
    markersRef.current.clear()

    // Add updated markers
    const addAllMarkers = async () => {
      for (const bus of buses) {
        const marker = await addBusMarker(bus)
        if (marker) {
          markersRef.current.set(bus.id, marker)
        }
      }
    }
    
    addAllMarkers()
  }, [buses, map, addBusMarker])

  // Initialize Leaflet Map
  useEffect(() => {
    // Prevent multiple initializations
    if (inititalizedRef.current || isInitializingRef.current || (mapRef.current && mapRef.current._leaflet_id)) {
      return
    }

    let mapInstance = null
    
    const initMap = async () => {
      if (!mapRef.current || inititalizedRef.current || isInitializingRef.current) return

      try {
        // Check if map container is already initialized
        if (mapRef.current._leaflet_id) {
          console.warn('Map container already initialized, skipping...')
          return
        }

        // Mark as initializing to prevent concurrent initialization
        isInitializingRef.current = true

        // Dynamically import Leaflet
        const L = (await import('leaflet')).default

        // Fix default marker icons
        delete L.Icon.Default.prototype._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        })
        
        // Center on Angul, Odisha (as per simulator configuration)
        const mapCenter = center || [20.8467, 85.1021]

        // Double-check before creating map instance
        if (mapRef.current._leaflet_id) {
          console.warn('Map container was initialized during async operation, aborting...')
          isInitializingRef.current = false
          return
        }

        mapInstance = L.map(mapRef.current).setView(mapCenter, 13)

        // Mark as successfully initialized
        inititalizedRef.current = true
        isInitializingRef.current = false

        // Add OpenStreetMap tiles
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(mapInstance)

        setMap(mapInstance)
        setIsLoading(false)

        // Map is ready, markers will be added by useEffect when buses data is available

        // Get user location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const userPos = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              }
              setUserLocation(userPos)

              const userIcon = L.divIcon({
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

              L.marker([userPos.lat, userPos.lng], { icon: userIcon })
                .addTo(mapInstance)
                .bindPopup("Your Location")
            },
            () => {
              console.log("Geolocation permission denied")
            },
          )
        }
      } catch (err) {
        console.error("Map initialization error:", err)
        setError("Failed to initialize map")
        setIsLoading(false)
        inititalizedRef.current = false
        isInitializingRef.current = false
      }
    }

    initMap()

    // Cleanup function
    return () => {
      if (mapInstance) {
        try {
          // Clear all markers
          markersRef.current.forEach(marker => {
            mapInstance.removeLayer(marker)
          })
          markersRef.current.clear()
          
          // Remove map instance
          mapInstance.remove()
          mapInstance = null
        } catch (e) {
          console.warn('Map cleanup error:', e)
        }
      }
      if (map && map !== mapInstance) {
        try {
          // Clear all markers
          markersRef.current.forEach(marker => {
            map.removeLayer(marker)
          })
          markersRef.current.clear()
          
          // Remove map instance
          map.remove()
          setMap(null)
        } catch (e) {
          console.warn('Map cleanup error:', e)
        }
      }
      inititalizedRef.current = false
      isInitializingRef.current = false
    }
  }, [center])

  // Separate cleanup effect for when component unmounts
  useEffect(() => {
    return () => {
      if (map) {
        try {
          map.remove()
          inititalizedRef.current = false
        } catch (e) {
          console.warn('Map unmount cleanup error:', e)
        }
      }
    }
  }, [map])

  const centerOnBus = (busId) => {
    const bus = buses.find((b) => b.id === busId)
    if (bus && bus.position && map) {
      map.setView(bus.position, 15)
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
              Live Buses ({buses.length})
            </h3>
            {alerts.length > 0 && (
              <Badge variant="destructive" className="text-xs">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {alerts.length} Alert{alerts.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>

          {alerts.length > 0 && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="text-sm font-medium text-red-900 mb-2">Recent Alerts</h4>
              <div className="space-y-1">
                {alerts.slice(0, 3).map(alert => (
                  <p key={alert.id} className="text-xs text-red-700">
                    🚨 Bus {alert.bus_id}: Route deviation detected
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {buses.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <div className="w-12 h-12 mx-auto mb-2 opacity-50">🚌</div>
                <p className="text-sm">No buses currently active</p>
                <p className="text-xs">Start the GPS simulator to see live data</p>
              </div>
            ) : (
              buses.map((bus) => {
                const hasAlert = alerts.some(alert => alert.bus_id === bus.id)
                const eta = bus.distanceToStop && bus.speed && bus.speed > 0 
                  ? `${DataUtils.calculateETA(bus.distanceToStop, bus.speed)} min`
                  : 'N/A'
                
                return (
                  <div
                    key={bus.id}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedBus === bus.id ? "bg-primary/5 border-primary/20" : "bg-muted/30 hover:bg-muted/50"
                    } ${hasAlert ? 'border-red-300 bg-red-50/50' : ''}`}
                    onClick={() => centerOnBus(bus.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">Bus {bus.id}</span>
                        <Badge className={`text-xs ${
                          hasAlert ? 'bg-red-100 text-red-800' : 
                          bus.status === 'dwell' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {hasAlert ? 'ALERT' : bus.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        Route: {bus.route || 'Unknown'}
                      </p>
                      {bus.nextStop && (
                        <p className="text-xs text-muted-foreground">
                          Next: {bus.nextStop}
                        </p>
                      )}
                    </div>

                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Clock className="w-3 h-3" />
                        <span>{eta}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Navigation className="w-3 h-3" />
                        <span>{(bus.speed || 0).toFixed(0)} km/h</span>
                      </div>
                      {bus.lastUpdate && (
                        <div className="text-xs text-muted-foreground">
                          {DataUtils.formatTime(bus.lastUpdate)}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
