"use client"

import { useState } from "react"
import { DashboardHeader } from "../../components/dashboard/dashboard-header"
import { LeafletMap } from "../../components/dashboard/leaflet-map"
import { BusDetailsCard } from "../../components/dashboard/bus-details-card"
import { RouteFilter } from "../../components/dashboard/route-filter"
import { Card, CardContent } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { Search, Map, List, Zap } from "lucide-react"

// Enhanced mock data with detailed bus information
const mockBusesDetailed = [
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
    driver: "Rajesh Kumar",
    capacity: 45,
    currentPassengers: 12,
    stops: [
      { id: "1", name: "Central Station", eta: "Completed", status: "completed" },
      { id: "2", name: "Market Square", eta: "Completed", status: "completed" },
      { id: "3", name: "City Mall", eta: "5 min", status: "current" },
      { id: "4", name: "University Gate", eta: "12 min", status: "upcoming" },
      { id: "5", name: "Hospital Junction", eta: "18 min", status: "upcoming" },
    ],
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
    driver: "Priya Sharma",
    capacity: 50,
    currentPassengers: 32,
    stops: [
      { id: "1", name: "Bus Depot", eta: "Completed", status: "completed" },
      { id: "2", name: "Railway Station", eta: "Completed", status: "completed" },
      { id: "3", name: "Main Station", eta: "12 min", status: "current", delay: 8 },
      { id: "4", name: "Shopping Complex", eta: "20 min", status: "upcoming", delay: 8 },
      { id: "5", name: "Residential Area", eta: "28 min", status: "upcoming", delay: 8 },
    ],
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
    driver: "Amit Patel",
    capacity: 40,
    currentPassengers: 38,
    stops: [
      { id: "1", name: "Tech Park", eta: "Completed", status: "completed" },
      { id: "2", name: "College Road", eta: "Completed", status: "completed" },
      { id: "3", name: "University Gate", eta: "3 min", status: "current" },
      { id: "4", name: "Library Square", eta: "8 min", status: "upcoming" },
      { id: "5", name: "Sports Complex", eta: "15 min", status: "upcoming" },
    ],
  },
]

export default function TrackPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedBus, setSelectedBus] = useState(null)
  const [filteredBuses, setFilteredBuses] = useState(mockBusesDetailed)
  const [activeTab, setActiveTab] = useState("map")

  const handleSearch = (query) => {
    setSearchQuery(query)
    if (!query.trim()) {
      setFilteredBuses(mockBusesDetailed)
      return
    }

    const filtered = mockBusesDetailed.filter(
      (bus) =>
        bus.route.toLowerCase().includes(query.toLowerCase()) ||
        bus.nextStop.toLowerCase().includes(query.toLowerCase()) ||
        bus.driver.toLowerCase().includes(query.toLowerCase()),
    )
    setFilteredBuses(filtered)
  }

  const handleFilterChange = (filters) => {
    let filtered = mockBusesDetailed

    if (filters.route) {
      filtered = filtered.filter((bus) => bus.route === filters.route)
    }
    if (filters.status) {
      filtered = filtered.filter((bus) => bus.status === filters.status)
    }
    if (filters.occupancy) {
      filtered = filtered.filter((bus) => bus.occupancy === filters.occupancy)
    }

    setFilteredBuses(filtered)
  }

  const handleTrackBus = (busId) => {
    setSelectedBus(busId)
    setActiveTab("map")
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Search and Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="md:col-span-3">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by route, destination, or driver name"
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Live Buses</span>
              </div>
              <p className="text-2xl font-bold text-primary">{filteredBuses.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <RouteFilter onFilterChange={handleFilterChange} />

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="w-4 h-4" />
              Map View
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              List View
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-4">
            <LeafletMap height="600px" showBusList={false} />

            {/* Selected Bus Details */}
            {selectedBus && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredBuses
                  .filter((bus) => bus.id === selectedBus)
                  .map((bus) => (
                    <BusDetailsCard key={bus.id} bus={bus} onTrack={() => handleTrackBus(bus.id)} />
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="list" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredBuses.map((bus) => (
                <BusDetailsCard key={bus.id} bus={bus} onTrack={() => handleTrackBus(bus.id)} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
