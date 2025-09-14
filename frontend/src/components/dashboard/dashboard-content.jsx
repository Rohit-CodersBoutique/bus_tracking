"use client"

import { useState, useEffect } from "react"
import { Card } from "../ui/card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import FullScreenMapModal from "./full-screen-map-modal"
import { useResponsive } from "../../hooks/useResponsive"
import { BusAPI } from "../../lib/api"
import { 
  Bus, 
  Clock, 
  MapPin, 
  Zap, 
  Users, 
  TrendingUp,
  Navigation,
  Ticket,
  AlertCircle,
  CheckCircle
} from "lucide-react"

export function DashboardContent() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [isMapModalOpen, setIsMapModalOpen] = useState(false)
  const { isMobile } = useResponsive()
  const [nearbyBuses, setNearbyBuses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Load buses from API
  useEffect(() => {
    const loadBuses = async () => {
      try {
        const response = await BusAPI.getActive()
        const buses = response.data || []
        
        // Transform API data to match component needs
        const transformedBuses = buses.slice(0, 3).map((bus, index) => ({
          id: bus.vehicleNo || `BUS00${index + 1}`,
          route: bus.route?.name || `Route ${index + 1}`,
          eta: Math.floor(Math.random() * 15) + 3, // Mock ETA for now
          occupancy: Math.floor(Math.random() * 100),
          status: Math.random() > 0.3 ? "on-time" : "delayed"
        }))
        
        setNearbyBuses(transformedBuses)
      } catch (error) {
        console.error("Failed to load buses:", error)
        // Fallback to mock data if API fails
        setNearbyBuses([
          {
            id: "BUS001",
            route: "Angul - Bhubaneswar", 
            eta: 5,
            occupancy: 65,
            status: "on-time"
          },
          {
            id: "BUS002",
            route: "City Center Loop",
            eta: 12,
            occupancy: 40,
            status: "delayed"
          },
          {
            id: "BUS003",
            route: "University - Mall",
            eta: 8,
            occupancy: 85,
            status: "on-time"
          }
        ])
      } finally {
        setLoading(false)
      }
    }
    
    loadBuses()
    
    // Refresh every 30 seconds
    const interval = setInterval(loadBuses, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="max-w-6xl mx-auto space-y-4 lg:space-y-6 pb-4">
      {/* Welcome Header */}
      <div className="mb-6 lg:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1 lg:mb-2">
              Good {currentTime.getHours() < 12 ? 'Morning' : currentTime.getHours() < 18 ? 'Afternoon' : 'Evening'}!
            </h1>
            <p className="text-sm lg:text-base text-muted-foreground">
              Here's your transit overview for today
            </p>
          </div>
          <div className="eta-highlight lg:text-right">
            <div className="font-bold text-primary text-xl lg:text-2xl">
              {currentTime.toLocaleTimeString('en-IN', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
              })}
            </div>
            <div className="text-muted-foreground font-medium text-xs lg:text-sm">
              Current Time
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6 lg:mb-8">
        <Card className="data-card p-4 lg:p-6 hover:shadow-lg transition-all cursor-pointer bg-primary text-primary-foreground border-primary">
          <div className="flex items-center gap-3 lg:gap-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <Bus className="w-5 h-5 lg:w-6 lg:h-6 text-primary-foreground" />
            </div>
            <div>
              <div className="font-semibold text-primary-foreground text-sm lg:text-base">Track</div>
              <div className="text-primary-foreground/80 text-xs lg:text-sm">Live Buses</div>
            </div>
          </div>
        </Card>

        <Card className="data-card p-4 lg:p-6 hover:shadow-lg transition-all cursor-pointer bg-primary text-primary-foreground border-primary">
          <div className="flex items-center gap-3 lg:gap-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <Ticket className="w-5 h-5 lg:w-6 lg:h-6 text-primary-foreground" />
            </div>
            <div>
              <div className="font-semibold text-primary-foreground text-sm lg:text-base">Book</div>
              <div className="text-primary-foreground/80 text-xs lg:text-sm">Quick Ticket</div>
            </div>
          </div>
        </Card>

        <Card className="data-card p-4 lg:p-6">
          <div className="flex items-center gap-3 lg:gap-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-accent/20 rounded-full flex items-center justify-center">
              <MapPin className="w-5 h-5 lg:w-6 lg:h-6 text-accent-foreground" />
            </div>
            <div>
              <div className="font-semibold text-foreground text-sm lg:text-base">5</div>
              <div className="text-muted-foreground text-xs lg:text-sm">Nearby Routes</div>
            </div>
          </div>
        </Card>

        <Card className="data-card p-4 lg:p-6">
          <div className="flex items-center gap-3 lg:gap-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-muted rounded-full flex items-center justify-center">
              <TrendingUp className="w-5 h-5 lg:w-6 lg:h-6 text-muted-foreground" />
            </div>
            <div>
              <div className="font-semibold text-foreground text-sm lg:text-base">₹245</div>
              <div className="text-muted-foreground text-xs lg:text-sm">This Month</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Mobile Map Access - Only show on mobile/tablet */}
      {isMobile && (
        <Card className="data-card p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-500 rounded-full flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-medium text-gray-900">Live Bus Tracking</div>
                <div className="text-sm text-gray-600">View buses on map</div>
              </div>
            </div>
            <Button
              onClick={() => setIsMapModalOpen(true)}
              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg"
            >
              Open Map
            </Button>
          </div>
        </Card>
      )}

      {/* Live Bus Information */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Nearby Buses */}
        <Card className="data-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="live-bus-pin w-3 h-3"></div>
            <h2 className="text-xl font-semibold">Nearby Buses</h2>
            <Badge variant="secondary" className="ml-auto">
              Live Updates
            </Badge>
          </div>
          
          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <div className="text-muted-foreground">Loading buses...</div>
              </div>
            ) : nearbyBuses.length === 0 ? (
              <div className="flex items-center justify-center p-8">
                <div className="text-muted-foreground">No buses found nearby</div>
              </div>
            ) : (
              nearbyBuses.map((bus) => (
                <div key={bus.id} className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Bus className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">{bus.route}</h3>
                      <p className="text-sm text-muted-foreground">Bus {bus.id}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="eta-highlight mb-2">
                      {bus.eta} min
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className={`text-sm ${bus.occupancy > 80 ? 'text-destructive' : bus.occupancy > 60 ? 'text-amber-600' : 'text-green-600'}`}>
                        {bus.occupancy}%
                      </span>
                      {bus.status === 'on-time' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="data-card p-6">
          <h2 className="text-xl font-semibold mb-6">Recent Activity</h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-3 rounded-lg bg-muted/50">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mt-1">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Ticket Booked</p>
                <p className="text-xs text-muted-foreground">Angul to Bhubaneswar - Today 9:30 AM</p>
                <span className="eta-highlight text-xs mt-1">₹45</span>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-3 rounded-lg bg-muted/50">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mt-1">
                <Navigation className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Route Tracked</p>
                <p className="text-xs text-muted-foreground">University Loop - Yesterday 6:45 PM</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-3 rounded-lg bg-muted/50">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mt-1">
                <Zap className="w-4 h-4 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Quick Pay Used</p>
                <p className="text-xs text-muted-foreground">Bus BUS001 - 2 days ago</p>
                <span className="eta-highlight text-xs mt-1">₹25</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Mobile Map View - Only visible on mobile when map is not in sidebar */}
      {isMobile && (
        <Card className="data-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Live Map</h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsMapModalOpen(true)}
            >
              View Full Map
            </Button>
          </div>
          <div 
            className="h-64 bg-muted rounded-lg flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors"
            onClick={() => setIsMapModalOpen(true)}
          >
            <div className="text-center text-muted-foreground">
              <MapPin className="w-12 h-12 mx-auto mb-2" />
              <p>Tap to view interactive map</p>
            </div>
          </div>
        </Card>
      )}

      {/* Full Screen Map Modal */}
      <FullScreenMapModal 
        isOpen={isMapModalOpen} 
        onClose={() => setIsMapModalOpen(false)} 
      />
    </div>
  )
}