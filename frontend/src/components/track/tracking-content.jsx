"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { cn } from "../../lib/utils"
import { 
  Search, 
  MapPin, 
  Clock, 
  Users, 
  Bus, 
  Navigation, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Route,
  Filter,
  ArrowRight,
  Zap,
  TrendingUp
} from "lucide-react"

// Enhanced mock data
const mockBuses = [
  {
    id: "BH-01-X-1234",
    route: "Route 15A: Angul → CDA",
    lat: 22.7196,
    lng: 75.8577,
    heading: 45,
    speed: 28,
    eta: "3 mins",
    status: "on-time",
    nextStop: "CDA Market",
    driver: "Rajesh Kumar",
    capacity: 45,
    passengers: 12,
    occupancy: "Low",
    lastUpdate: "2 sec ago",
    stops: [
      { id: "1", name: "Angul Bus Stand", status: "completed", time: "Departed" },
      { id: "2", name: "Railway Colony", status: "completed", time: "Departed" },
      { id: "3", name: "CDA Market", status: "current", time: "3 mins" },
      { id: "4", name: "Stadium Road", status: "upcoming", time: "8 mins" },
      { id: "5", name: "CDA Sector-4", status: "upcoming", time: "12 mins" },
    ],
  },
  {
    id: "BH-01-X-5678",
    route: "Route 22B: CDA → Stadium",
    lat: 22.728,
    lng: 75.8573,
    heading: 180,
    speed: 18,
    eta: "7 mins",
    status: "delayed",
    nextStop: "Stadium Complex",
    driver: "Priya Sharma",
    capacity: 50,
    passengers: 32,
    occupancy: "Medium",
    lastUpdate: "5 sec ago",
    stops: [
      { id: "1", name: "CDA Sector-1", status: "completed", time: "Departed" },
      { id: "2", name: "Market Square", status: "completed", time: "Departed" },
      { id: "3", name: "Stadium Complex", status: "current", time: "7 mins" },
      { id: "4", name: "University Gate", status: "upcoming", time: "15 mins" },
      { id: "5", name: "Hospital Junction", status: "upcoming", time: "22 mins" },
    ],
  },
  {
    id: "BH-01-X-9012",
    route: "Route 7C: Stadium → Market",
    lat: 22.7150,
    lng: 75.8620,
    heading: 270,
    speed: 35,
    eta: "2 mins",
    status: "on-time",
    nextStop: "Central Market",
    driver: "Amit Patel",
    capacity: 40,
    passengers: 8,
    occupancy: "Low",
    lastUpdate: "1 sec ago",
    stops: [
      { id: "1", name: "Stadium Complex", status: "completed", time: "Departed" },
      { id: "2", name: "Sports Colony", status: "completed", time: "Departed" },
      { id: "3", name: "Central Market", status: "current", time: "2 mins" },
      { id: "4", name: "Bus Terminal", status: "upcoming", time: "6 mins" },
      { id: "5", name: "Railway Station", status: "upcoming", time: "10 mins" },
    ],
  }
];

const TrackingContent = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBus, setSelectedBus] = useState(null);
  const [filteredBuses, setFilteredBuses] = useState(mockBuses);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, on-time, delayed

  // Filter buses based on search and status
  useEffect(() => {
    let filtered = mockBuses.filter(bus =>
      bus.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bus.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bus.nextStop.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (filter !== 'all') {
      filtered = filtered.filter(bus => 
        filter === 'on-time' ? bus.status === 'on-time' : bus.status === 'delayed'
      );
    }

    setFilteredBuses(filtered);
  }, [searchQuery, filter]);

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const getOccupancyColor = (occupancy) => {
    switch (occupancy) {
      case 'Low': return 'text-green-600 bg-green-500/10';
      case 'Medium': return 'text-yellow-600 bg-yellow-500/10';
      case 'High': return 'text-red-600 bg-red-500/10';
      default: return 'text-muted-foreground bg-muted/10';
    }
  };

  const getStatusColor = (status) => {
    return status === 'on-time' 
      ? 'text-green-600 bg-green-500/10' 
      : 'text-yellow-600 bg-yellow-500/10';
  };

  return (
    <div className="mobile-container flex-1 min-h-screen-mobile">
      {/* Header Section */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border/50 z-40 safe-top">
        <div className="mobile-padding">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
                Live Bus Tracking
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Real-time location and route information
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-muted-foreground font-medium">Live Updates</span>
              </div>
              <button
                onClick={handleRefresh}
                className={cn(
                  "p-2 hover:bg-muted/50 rounded-lg transition-colors touch-target",
                  isLoading && "pointer-events-none"
                )}
                title="Refresh data"
              >
                <RefreshCw className={cn(
                  "w-4 h-4 text-muted-foreground",
                  isLoading && "animate-spin"
                )} />
              </button>
            </div>
          </div>

          {/* Search and Filter Controls */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search bus ID, route, or destination..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all min-w-[100px]"
              >
                <option value="all">All Buses</option>
                <option value="on-time">On Time</option>
                <option value="delayed">Delayed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mobile-padding space-y-6 safe-bottom pb-20 lg:pb-6">
        {/* Quick Stats */}
        <section>
          <div className="mobile-grid max-w-none">
            <div className="data-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Bus className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-lg">
                    {filteredBuses.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Active Buses</p>
                </div>
              </div>
            </div>
            
            <div className="data-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-lg">
                    {filteredBuses.filter(b => b.status === 'on-time').length}
                  </p>
                  <p className="text-xs text-muted-foreground">On Schedule</p>
                </div>
              </div>
            </div>
            
            <div className="data-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-500/10 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-lg">
                    {filteredBuses.filter(b => b.status === 'delayed').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Delayed</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bus List */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-accent rounded-full"></div>
            <h2 className="text-lg sm:text-xl font-semibold text-foreground">
              Live Bus Locations
            </h2>
          </div>

          {filteredBuses.length === 0 ? (
            <div className="data-card p-8 text-center">
              <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold mb-2 text-foreground">No buses found</h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search terms or filter settings.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBuses.map((bus) => (
                <div
                  key={bus.id}
                  className={cn(
                    "data-card group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 border-transparent",
                    selectedBus?.id === bus.id && "border-primary/20 shadow-lg"
                  )}
                  onClick={() => setSelectedBus(selectedBus?.id === bus.id ? null : bus)}
                >
                  <div className="p-4 sm:p-6">
                    {/* Bus Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110",
                          bus.status === 'on-time' ? "bg-green-500/10 text-green-600" : "bg-yellow-500/10 text-yellow-600"
                        )}>
                          <Bus className="w-6 h-6" />
                        </div>
                        
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-foreground text-base sm:text-lg truncate">
                              {bus.id}
                            </h3>
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0",
                              getStatusColor(bus.status)
                            )}>
                              {bus.status === 'on-time' ? 'On Time' : 'Delayed'}
                            </span>
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0",
                              getOccupancyColor(bus.occupancy)
                            )}>
                              {bus.occupancy}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {bus.route}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span className="truncate">Next: {bus.nextStop}</span>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <Users className="w-3 h-3" />
                              <span>{bus.passengers}/{bus.capacity}</span>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <Zap className="w-3 h-3" />
                              <span>{bus.speed} km/h</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end gap-3 sm:flex-col sm:items-end sm:gap-1">
                        <div className="text-right">
                          <p className="font-bold text-primary text-lg sm:text-xl">
                            {bus.eta}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            ETA
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            Updated {bus.lastUpdate}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {selectedBus?.id === bus.id && (
                      <div className="mt-6 pt-6 border-t border-border/50 space-y-4">
                        {/* Route Progress */}
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <Route className="w-4 h-4 text-primary" />
                            <span className="text-sm font-medium text-foreground">Route Progress</span>
                          </div>
                          <div className="space-y-2">
                            {bus.stops.map((stop, index) => (
                              <div key={stop.id} className="flex items-center gap-3">
                                <div className={cn(
                                  "w-3 h-3 rounded-full flex-shrink-0",
                                  stop.status === 'completed' && "bg-green-500",
                                  stop.status === 'current' && "bg-primary animate-pulse",
                                  stop.status === 'upcoming' && "bg-muted border-2 border-muted-foreground/20"
                                )} />
                                <div className="flex-1 flex items-center justify-between">
                                  <span className={cn(
                                    "text-sm",
                                    stop.status === 'current' ? "font-medium text-primary" : "text-muted-foreground"
                                  )}>
                                    {stop.name}
                                  </span>
                                  <span className={cn(
                                    "text-xs",
                                    stop.status === 'current' ? "font-medium text-primary" : "text-muted-foreground"
                                  )}>
                                    {stop.time}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Driver & Additional Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Driver
                            </p>
                            <p className="text-sm text-foreground">{bus.driver}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Capacity
                            </p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-muted rounded-full h-2">
                                <div 
                                  className="bg-primary rounded-full h-2 transition-all duration-300"
                                  style={{ width: `${(bus.passengers / bus.capacity) * 100}%` }}
                                />
                              </div>
                              <span className="text-sm text-foreground font-medium">
                                {Math.round((bus.passengers / bus.capacity) * 100)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export { TrackingContent };