"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import FullScreenMapModal from "./full-screen-map-modal"
import { 
  MapPin, 
  Navigation, 
  Maximize2, 
  RefreshCw,
  Bus,
  Users,
  X
} from "lucide-react"

export function CompactMapView() {
  const mapRef = useRef(null)
  const inititalizedRef = useRef(false)
  const isInitializingRef = useRef(false)
  const [map, setMap] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [isFullScreenOpen, setIsFullScreenOpen] = useState(false)
  const [liveBuses] = useState([
    {
      id: "BUS001",
      position: [20.8467, 85.1021],
      route: "Angul - Bhubaneswar",
      occupancy: 65,
      speed: 45
    },
    {
      id: "BUS002",
      position: [20.8500, 85.1050],
      route: "City Center Loop", 
      occupancy: 40,
      speed: 35
    },
    {
      id: "BUS003",
      position: [20.8400, 85.0980],
      route: "University - Mall",
      occupancy: 85,
      speed: 50
    }
  ])

  useEffect(() => {
    let mapInstance = null
    
    if (typeof window !== 'undefined' && mapRef.current && !inititalizedRef.current && !isInitializingRef.current) {
      const initializeMap = async () => {
        try {
          // Check if map container is already initialized
          if (mapRef.current._leaflet_id) {
            console.warn('Compact map container already initialized, skipping...')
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

          // Double-check before creating map instance
          if (mapRef.current._leaflet_id) {
            console.warn('Compact map container was initialized during async operation, aborting...')
            isInitializingRef.current = false
            return
          }

          // Create map
          mapInstance = L.map(mapRef.current, {
            zoomControl: false,
            attributionControl: false,
            scrollWheelZoom: false,
            doubleClickZoom: false,
            touchZoom: false,
            boxZoom: false,
            keyboard: false,
            dragging: false
          }).setView([20.8467, 85.1021], 13)

          // Add tile layer
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: false
          }).addTo(mapInstance)

          // Add bus markers with accent yellow styling
          liveBuses.forEach(bus => {
            const busIcon = L.divIcon({
              className: 'custom-bus-marker',
              html: `<div class="live-bus-pin" style="
                background: #FFEB3B;
                color: #263238;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                border: 2px solid #FFEB3B;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 700;
                font-size: 11px;
                box-shadow: 0 2px 8px rgba(255, 235, 59, 0.4);
                animation: pulse-accent 2s infinite;
              ">${bus.id.slice(-1)}</div>`,
              iconSize: [28, 28],
              iconAnchor: [14, 14]
            })

            L.marker(bus.position, { icon: busIcon })
              .bindTooltip(`
                <div style="font-size: 12px; font-family: system-ui;">
                  <strong>${bus.id}</strong><br/>
                  ${bus.route}<br/>
                  <span style="color: #FFEB3B; font-weight: 600;">${bus.speed} km/h</span><br/>
                  <span style="color: ${bus.occupancy > 80 ? '#D32F2F' : bus.occupancy > 60 ? '#FF9800' : '#4CAF50'};">
                    ${bus.occupancy}% occupied
                  </span>
                </div>
              `, {
                direction: 'top',
                offset: [0, -10]
              })
              .addTo(mapInstance)
          })

          // Mark as successfully initialized
          inititalizedRef.current = true
          isInitializingRef.current = false

          setMap(mapInstance)
          setIsLoading(false)

        } catch (error) {
          console.error('Failed to initialize compact map:', error)
          setIsLoading(false)
          inititalizedRef.current = false
          isInitializingRef.current = false
        }
      }

      initializeMap()
    }

    return () => {
      if (mapInstance) {
        try {
          mapInstance.remove()
          mapInstance = null
        } catch (error) {
          console.warn('Error cleaning up map:', error)
        }
      }
      if (map && map !== mapInstance) {
        try {
          map.remove()
          setMap(null)
        } catch (error) {
          console.warn('Error cleaning up existing map:', error)
        }
      }
      inititalizedRef.current = false
      isInitializingRef.current = false
    }
  }, []) // Empty dependency array to prevent re-initialization

  const handleRefresh = () => {
    setLastUpdated(new Date())
    // In a real app, this would trigger a data refresh
  }

  return (
    <div className="space-y-4">
      {/* Hide compact map content when full-screen modal is open */}
      {!isFullScreenOpen ? (
        <>
          {/* Map Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Live Map</h2>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                className="hover:bg-primary/10"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-primary/10"
                onClick={() => setIsFullScreenOpen(true)}
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

      {/* Map Container */}
      <Card className="data-card overflow-hidden">
        <div className="relative">
          <div 
            ref={mapRef} 
            className="h-80 w-full bg-muted"
            style={{ 
              background: isLoading ? 'hsl(var(--muted))' : 'transparent' 
            }}
          />
          
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <div className="text-center text-muted-foreground">
                <MapPin className="w-8 h-8 mx-auto mb-2 animate-pulse" />
                <p className="text-sm">Loading map...</p>
              </div>
            </div>
          )}

          {/* Live Status Indicator */}
          <div className="absolute top-3 left-3">
            <Badge className="live-bus-pin text-xs">
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse mr-1" />
              LIVE
            </Badge>
          </div>

          {/* Legend */}
          <div className="absolute bottom-3 right-3 bg-card/90 backdrop-blur-sm rounded-lg p-2 text-xs">
            <div className="flex items-center gap-1 mb-1">
              <div className="w-3 h-3 bg-accent rounded-full" />
              <span>Active Buses</span>
            </div>
            <div className="text-muted-foreground">
              {liveBuses.length} online
            </div>
          </div>
        </div>
      </Card>

      {/* Bus Status Summary */}
      <Card className="data-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Bus className="w-5 h-5 text-primary" />
          <h3 className="font-medium">Active Buses</h3>
        </div>
        
        <div className="space-y-2">
          {liveBuses.map((bus, index) => (
            <div key={bus.id} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent rounded-full" />
                <span className="font-medium">{bus.id}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-3 h-3" />
                <span>{bus.occupancy}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="data-card p-4">
        <h3 className="font-medium mb-3">Quick Actions</h3>
        <div className="space-y-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full justify-start"
            onClick={() => setIsFullScreenOpen(true)}
          >
            <Navigation className="w-4 h-4 mr-2" />
            Full Map View
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full justify-start"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Find Nearby Stops
          </Button>
        </div>
      </Card>

      {/* Last Updated */}
      <div className="text-center text-xs text-muted-foreground">
        Last updated: {lastUpdated.toLocaleTimeString('en-IN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })}
      </div>
      </>
      ) : (
        /* Show placeholder when modal is open */
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-teal-600" />
          </div>
          <h3 className="font-medium text-gray-900 mb-2">Map in Full Screen</h3>
          <p className="text-sm text-gray-600">Close the full screen map to return to compact view</p>
        </div>
      )}

      {/* Full Screen Map Modal */}
      <FullScreenMapModal 
        isOpen={isFullScreenOpen} 
        onClose={() => setIsFullScreenOpen(false)} 
      />
    </div>
  )
}