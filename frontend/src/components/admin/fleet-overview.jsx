"use client"

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Progress } from "../ui/progress"
import { Bus, Users, Clock, AlertTriangle, TrendingUp, MapPin } from "lucide-react"

const fleetStats = {
  totalBuses: 45,
  activeBuses: 38,
  onTimeBuses: 32,
  delayedBuses: 6,
  totalPassengers: 1247,
  averageOccupancy: 68,
  totalRoutes: 12,
  emergencyAlerts: 3,
}

const routePerformance = [
  { route: "Route 15A", buses: 4, onTime: 3, delayed: 1, occupancy: 75, passengers: 180 },
  { route: "Route 22B", buses: 3, onTime: 2, delayed: 1, occupancy: 85, passengers: 165 },
  { route: "Route 8C", buses: 5, onTime: 4, delayed: 1, occupancy: 60, passengers: 220 },
  { route: "Route 12D", buses: 3, onTime: 3, delayed: 0, occupancy: 45, passengers: 95 },
  { route: "Route 5E", buses: 4, onTime: 4, delayed: 0, occupancy: 70, passengers: 140 },
]

export function FleetOverview() {
  const onTimePercentage = (fleetStats.onTimeBuses / fleetStats.activeBuses) * 100

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Buses</p>
                <p className="text-2xl font-bold text-primary">
                  {fleetStats.activeBuses}/{fleetStats.totalBuses}
                </p>
              </div>
              <Bus className="w-8 h-8 text-primary/60" />
            </div>
            <div className="mt-3">
              <Progress value={(fleetStats.activeBuses / fleetStats.totalBuses) * 100} className="h-2 rounded-full" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Passengers</p>
                <p className="text-2xl font-bold text-secondary">{fleetStats.totalPassengers}</p>
              </div>
              <Users className="w-8 h-8 text-secondary/60" />
            </div>
            <div className="mt-2 flex items-center gap-1 text-sm">
              <TrendingUp className="w-3 h-3 text-primary" />
              <span className="text-primary font-medium">+12% from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On-Time Performance</p>
                <p className="text-2xl font-bold text-primary">{Math.round(onTimePercentage)}%</p>
              </div>
              <Clock className="w-8 h-8 text-primary/60" />
            </div>
            <div className="mt-3">
              <Progress value={onTimePercentage} className="h-2 rounded-full" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Emergency Alerts</p>
                <p className="text-2xl font-bold text-destructive">{fleetStats.emergencyAlerts}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive/60" />
            </div>
            <div className="mt-2">
              <Badge variant="destructive" className="text-xs">
                2 Active
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Route Performance */}
      <Card className="overflow-x-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Route Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 min-w-[600px] sm:min-w-full">
          {routePerformance.map((route) => (
            <div
              key={route.route}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-muted/30 rounded-lg gap-4"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
                <div>
                  <h4 className="font-medium">{route.route}</h4>
                  <p className="text-sm text-muted-foreground">{route.buses} buses active</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge className="bg-primary text-primary-foreground">{route.onTime} On-time</Badge>
                  {route.delayed > 0 && <Badge className="bg-destructive text-destructive-foreground">{route.delayed} Delayed</Badge>}
                </div>
              </div>
              <div className="flex gap-6 text-sm items-center">
                <div className="text-center">
                  <p className="font-medium">{route.passengers}</p>
                  <p className="text-muted-foreground">Passengers</p>
                </div>
                <div className="text-center">
                  <p className="font-medium">{route.occupancy}%</p>
                  <p className="text-muted-foreground">Occupancy</p>
                </div>
                <div className="w-full sm:w-24">
                  <Progress value={route.occupancy} className="h-2 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 overflow-y-auto max-h-64">
          {[
            { color: "bg-primary", message: "Bus BUS001 completed Route 15A", time: "2 minutes ago" },
            { color: "bg-chart-4", message: "Route 22B experiencing 8-minute delay", time: "5 minutes ago" },
            { color: "bg-destructive", message: "Emergency alert received from Bus BUS003", time: "12 minutes ago" },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <div className={`w-2 h-2 ${item.color} rounded-full`} />
              <div className="flex-1">
                <p className="text-sm font-medium">{item.message}</p>
                <p className="text-xs text-muted-foreground">{item.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
