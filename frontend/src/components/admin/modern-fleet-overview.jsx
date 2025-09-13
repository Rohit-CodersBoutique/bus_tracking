"use client"

import { useState } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Progress } from "../ui/progress"
import { 
  Bus, 
  Users, 
  TrendingUp, 
  Clock, 
  MapPin,
  Fuel,
  Settings,
  AlertCircle,
  CheckCircle,
  Activity,
  Route,
  Zap
} from "lucide-react"

export function ModernFleetOverview() {
  const [timeFilter, setTimeFilter] = useState("today")

  const fleetStats = {
    totalBuses: 45,
    activeBuses: 38,
    totalPassengers: 1247,
    onTimePerformance: 84,
    totalRoutes: 12,
    activeRoutes: 10,
    averageOccupancy: 67,
    fuelEfficiency: 12.5
  }

  const routePerformance = [
    {
      id: "15A",
      name: "Route 15A - Angul to Bhubaneswar",
      buses: 4,
      status: "optimal",
      onTime: 3,
      delayed: 1,
      passengers: 180,
      occupancy: 75,
      lastUpdate: "2 min ago"
    },
    {
      id: "22B", 
      name: "Route 22B - City Center Loop",
      buses: 3,
      status: "good",
      onTime: 2,
      delayed: 1,
      passengers: 165,
      occupancy: 85,
      lastUpdate: "1 min ago"
    },
    {
      id: "8C",
      name: "Route 8C - University Circuit", 
      buses: 5,
      status: "attention",
      onTime: 4,
      delayed: 1,
      passengers: 220,
      occupancy: 60,
      lastUpdate: "5 min ago"
    },
    {
      id: "12D",
      name: "Route 12D - Industrial Area",
      buses: 2,
      status: "optimal",
      onTime: 2,
      delayed: 0,
      passengers: 95,
      occupancy: 65,
      lastUpdate: "3 min ago"
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case "optimal":
        return "bg-green-100 text-green-800 border-green-200"
      case "good":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "attention":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "critical":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header with Time Filter */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Fleet Overview</h2>
          <p className="text-gray-600">Real-time fleet performance and analytics</p>
        </div>
        
        <div className="flex items-center gap-2">
          {["today", "week", "month"].map((period) => (
            <Button
              key={period}
              variant={timeFilter === period ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeFilter(period)}
              className="capitalize"
            >
              {period}
            </Button>
          ))}
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-1">Active Buses</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-blue-900">{fleetStats.activeBuses}</span>
                <span className="text-sm text-blue-600">/ {fleetStats.totalBuses}</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
              <Bus className="w-6 h-6 text-white" />
            </div>
          </div>
          <Progress value={(fleetStats.activeBuses / fleetStats.totalBuses) * 100} className="mt-3 h-2" />
        </Card>

        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700 mb-1">Total Passengers</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-green-900">{fleetStats.totalPassengers.toLocaleString()}</span>
                <Badge className="bg-green-500 text-white text-xs">
                  +12%
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">↗ +156 from yesterday</p>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-700 mb-1">On-Time Performance</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-purple-900">{fleetStats.onTimePerformance}%</span>
                <Badge className="bg-purple-500 text-white text-xs">
                  Good
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
          <Progress value={fleetStats.onTimePerformance} className="mt-3 h-2" />
        </Card>

        <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-700 mb-1">Avg Occupancy</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-orange-900">{fleetStats.averageOccupancy}%</span>
                <Badge className="bg-orange-500 text-white text-xs">
                  Optimal
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
          <Progress value={fleetStats.averageOccupancy} className="mt-3 h-2" />
        </Card>
      </div>

      {/* Route Performance Section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Route className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Route Performance</h3>
              <p className="text-sm text-gray-600">Live status of all active routes</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
              <span className="text-xs text-gray-600">On Time</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full" />
              <span className="text-xs text-gray-600">Delayed</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-full" />
              <span className="text-xs text-gray-600">Critical</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {routePerformance.map((route) => (
            <Card key={route.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs font-mono">
                      {route.id}
                    </Badge>
                    <Badge className={getStatusColor(route.status)}>
                      {route.status}
                    </Badge>
                  </div>
                  <h4 className="font-medium text-gray-900 mb-1">{route.name}</h4>
                  <p className="text-xs text-gray-500">Updated {route.lastUpdate}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{route.buses}</div>
                  <div className="text-xs text-gray-500">Buses</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{route.passengers}</div>
                  <div className="text-xs text-gray-500">Passengers</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{route.occupancy}%</div>
                  <div className="text-xs text-gray-500">Occupancy</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-gray-600">{route.onTime} on time</span>
                  </div>
                  {route.delayed > 0 && (
                    <div className="flex items-center gap-1">
                      <AlertCircle className="w-4 h-4 text-yellow-600" />
                      <span className="text-gray-600">{route.delayed} delayed</span>
                    </div>
                  )}
                </div>
                
                <Button variant="ghost" size="sm" className="text-xs">
                  <Activity className="w-3 h-3 mr-1" />
                  Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Fuel className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Fuel Efficiency</h3>
            </div>
            <Badge className="bg-blue-100 text-blue-800">
              {fleetStats.fuelEfficiency} km/l
            </Badge>
          </div>
          <Progress value={75} className="h-2" />
          <p className="text-xs text-gray-600 mt-2">15% better than last month</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Maintenance</h3>
            </div>
            <Badge className="bg-green-100 text-green-800">
              3 Due
            </Badge>
          </div>
          <Progress value={88} className="h-2" />
          <p className="text-xs text-gray-600 mt-2">Next service in 2 days</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">System Health</h3>
            </div>
            <Badge className="bg-green-100 text-green-800">
              Excellent
            </Badge>
          </div>
          <Progress value={96} className="h-2" />
          <p className="text-xs text-gray-600 mt-2">All systems operational</p>
        </Card>
      </div>
    </div>
  )
}