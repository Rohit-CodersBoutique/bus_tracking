"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Badge } from "../ui/badge"
import { Download, Calendar, TrendingUp, TrendingDown, BarChart3 } from "lucide-react"

const reportData = {
  daily: {
    totalTrips: 156,
    totalPassengers: 2847,
    averageDelay: 4.2,
    onTimePercentage: 84,
    revenue: 71175,
    fuelConsumption: 245,
  },
  weekly: {
    totalTrips: 1092,
    totalPassengers: 19929,
    averageDelay: 5.1,
    onTimePercentage: 81,
    revenue: 498225,
    fuelConsumption: 1715,
  },
  monthly: {
    totalTrips: 4680,
    totalPassengers: 85320,
    averageDelay: 4.8,
    onTimePercentage: 83,
    revenue: 2132500,
    fuelConsumption: 7350,
  },
}

const routeAnalytics = [
  { route: "Route 15A", trips: 28, passengers: 520, revenue: 13000, efficiency: 92 },
  { route: "Route 22B", trips: 24, passengers: 480, revenue: 14400, efficiency: 88 },
  { route: "Route 8C", trips: 32, passengers: 640, revenue: 14080, efficiency: 95 },
  { route: "Route 12D", trips: 20, passengers: 300, revenue: 6600, efficiency: 75 },
  { route: "Route 5E", trips: 26, passengers: 390, revenue: 9750, efficiency: 85 },
]

export function ReportsSection() {
  const [selectedPeriod, setSelectedPeriod] = useState("daily")
  const [isExporting, setIsExporting] = useState(false)

  const currentData = reportData[selectedPeriod]

  const handleExport = async (format) => {
    setIsExporting(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsExporting(false)
    // In real app, this would generate and download the report
  }

  return (
    <div className="space-y-6">
      {/* Report Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Period:</span>
                <Select value={selectedPeriod} onValueChange={(value) => setSelectedPeriod(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => handleExport("pdf")} disabled={isExporting}>
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExport("excel")} disabled={isExporting}>
                <Download className="w-4 h-4 mr-2" />
                Export Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Total Trips</p>
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold">{currentData.totalTrips.toLocaleString()}</p>
            <p className="text-sm text-primary">+8% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Total Passengers</p>
              <TrendingUp className="w-4 h-4 text-secondary" />
            </div>
            <p className="text-2xl font-bold">{currentData.totalPassengers.toLocaleString()}</p>
            <p className="text-sm text-secondary">+12% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">On-Time Performance</p>
              <TrendingDown className="w-4 h-4 text-chart-4" />
            </div>
            <p className="text-2xl font-bold">{currentData.onTimePercentage}%</p>
            <p className="text-sm text-chart-4">-3% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Average Delay</p>
              <TrendingUp className="w-4 h-4 text-chart-4" />
            </div>
            <p className="text-2xl font-bold">{currentData.averageDelay} min</p>
            <p className="text-sm text-chart-4">+0.8 min from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Revenue</p>
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold">₹{currentData.revenue.toLocaleString()}</p>
            <p className="text-sm text-primary">+15% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Fuel Consumption</p>
              <TrendingDown className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold">{currentData.fuelConsumption}L</p>
            <p className="text-sm text-primary">-5% from last period</p>
          </CardContent>
        </Card>
      </div>

      {/* Route Analytics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Route Performance Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {routeAnalytics.map((route) => (
              <div key={route.route} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-4">
                  <div>
                    <h4 className="font-medium">{route.route}</h4>
                    <p className="text-sm text-muted-foreground">{route.trips} trips completed</p>
                  </div>
                  <Badge
                    className={
                      route.efficiency >= 90
                        ? "bg-primary text-primary-foreground"
                        : route.efficiency >= 80
                          ? "bg-chart-3 text-black"
                          : "bg-chart-4 text-white"
                    }
                  >
                    {route.efficiency}% Efficiency
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-6 text-sm">
                  <div className="text-center">
                    <p className="font-medium">{route.passengers}</p>
                    <p className="text-muted-foreground">Passengers</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">₹{route.revenue.toLocaleString()}</p>
                    <p className="text-muted-foreground">Revenue</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">₹{Math.round(route.revenue / route.passengers)}</p>
                    <p className="text-muted-foreground">Per Passenger</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Status */}
      {isExporting && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <div>
                <p className="font-medium text-primary">Generating Report...</p>
                <p className="text-sm text-muted-foreground">This may take a few moments</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
