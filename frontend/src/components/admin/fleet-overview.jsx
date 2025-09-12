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
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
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
            <div className="mt-2">
              <Progress value={(fleetStats.activeBuses / fleetStats.totalBuses) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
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
              <span className="text-primary">+12% from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On-Time Performance</p>
                <p className="text-2xl font-bold text-primary">{Math.round(onTimePercentage)}%</p>
              </div>
              <Clock className="w-8 h-8 text-primary/60" />
            </div>
            <div className="mt-2">
              <Progress value={onTimePercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Emergency Alerts</p>
                <p className="text-2xl font-bold text-destructive">{fleetStats.emergencyAlerts}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive/60" />
            </div>
            <div className="mt-2">
              <Badge variant="outline" className="text-xs text-destructive border-destructive/20">
                2 Active
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Route Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Route Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {routePerformance.map((route) => (
              <div key={route.route} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-4">
                  <div>
                    <h4 className="font-medium">{route.route}</h4>
                    <p className="text-sm text-muted-foreground">{route.buses} buses active</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge className="bg-primary text-primary-foreground">{route.onTime} On-time</Badge>
                    {route.delayed > 0 && <Badge className="bg-chart-4 text-white">{route.delayed} Delayed</Badge>}
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="font-medium">{route.passengers}</p>
                    <p className="text-muted-foreground">Passengers</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{route.occupancy}%</p>
                    <p className="text-muted-foreground">Occupancy</p>
                  </div>
                  <div className="w-20">
                    <Progress value={route.occupancy} className="h-2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium">Bus BUS001 completed Route 15A</p>
                <p className="text-xs text-muted-foreground">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <div className="w-2 h-2 bg-chart-4 rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium">Route 22B experiencing 8-minute delay</p>
                <p className="text-xs text-muted-foreground">5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <div className="w-2 h-2 bg-destructive rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium">Emergency alert received from Bus BUS003</p>
                <p className="text-xs text-muted-foreground">12 minutes ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
