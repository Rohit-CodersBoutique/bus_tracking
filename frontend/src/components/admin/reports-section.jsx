"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Badge } from "../ui/badge"
import { Download, Calendar, TrendingUp, TrendingDown, BarChart3 } from "lucide-react"

const reportData = {
  daily: { totalTrips: 156, totalPassengers: 2847, averageDelay: 4.2, onTimePercentage: 84, revenue: 71175, fuelConsumption: 245 },
  weekly: { totalTrips: 1092, totalPassengers: 19929, averageDelay: 5.1, onTimePercentage: 81, revenue: 498225, fuelConsumption: 1715 },
  monthly: { totalTrips: 4680, totalPassengers: 85320, averageDelay: 4.8, onTimePercentage: 83, revenue: 2132500, fuelConsumption: 7350 },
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
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExport("pdf")} disabled={isExporting}>
              <Download className="w-4 h-4 mr-2" />Export PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport("excel")} disabled={isExporting}>
              <Download className="w-4 h-4 mr-2" />Export Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: "Total Trips", value: currentData.totalTrips, trend: 8, icon: TrendingUp },
          { label: "Total Passengers", value: currentData.totalPassengers, trend: 12, icon: TrendingUp },
          { label: "On-Time Performance", value: currentData.onTimePercentage, trend: -3, icon: TrendingDown },
          { label: "Average Delay", value: currentData.averageDelay, trend: 0.8, icon: TrendingUp },
          { label: "Revenue", value: currentData.revenue, trend: 15, icon: TrendingUp, prefix: "₹" },
          { label: "Fuel Consumption", value: currentData.fuelConsumption, trend: -5, icon: TrendingDown, suffix: "L" },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
                <kpi.icon className={`w-4 h-4 ${kpi.trend >= 0 ? "text-green-500" : "text-red-500"}`} />
              </div>
              <p className="text-2xl font-bold">
                {kpi.prefix || ""}{kpi.value.toLocaleString()}{kpi.suffix || ""}
              </p>
              <p className={`text-sm ${kpi.trend >= 0 ? "text-green-500" : "text-red-500"}`}>
                {kpi.trend >= 0 ? `+${kpi.trend}%` : `${kpi.trend}%`} from last period
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Route Analytics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Route Performance Analytics
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="min-w-[600px] space-y-4">
            {routeAnalytics.map((route) => (
              <div key={route.route} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-muted/30 rounded-lg gap-3">
                <div className="flex items-center gap-4">
                  <div>
                    <h4 className="font-medium">{route.route}</h4>
                    <p className="text-sm text-muted-foreground">{route.trips} trips completed</p>
                  </div>
                  <Badge className={
                    route.efficiency >= 90 ? "bg-green-100 text-green-800" :
                    route.efficiency >= 80 ? "bg-yellow-100 text-yellow-800" :
                    "bg-red-100 text-red-800"
                  }>
                    {route.efficiency}% Efficiency
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm text-center">
                  <div>
                    <p className="font-medium">{route.passengers}</p>
                    <p className="text-muted-foreground">Passengers</p>
                  </div>
                  <div>
                    <p className="font-medium">₹{route.revenue.toLocaleString()}</p>
                    <p className="text-muted-foreground">Revenue</p>
                  </div>
                  <div>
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
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            <div>
              <p className="font-medium text-primary">Generating Report...</p>
              <p className="text-sm text-muted-foreground">This may take a few moments</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
