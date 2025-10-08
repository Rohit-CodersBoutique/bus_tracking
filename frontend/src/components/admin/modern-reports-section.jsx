"use client"

import { useState } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Progress } from "../ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Download,
  Filter,
  Users,
  Clock,
  MapPin,
  DollarSign,
  Fuel,
  Activity
} from "lucide-react"

export function ModernReportsSection({ data }) {
  const [timeRange, setTimeRange] = useState("week")
  const [reportType, setReportType] = useState("overview")

  // Fallback to static data if no props provided
  const reportData = data || {
    overview: {
      totalTrips: 1247,
      totalPassengers: 15634,
      totalRevenue: 78250,
      avgOccupancy: 67.3,
      onTimePerformance: 84.2,
      fuelConsumption: 2340
    },
    trends: [
      { label: "Mon", passengers: 2100, revenue: 10500, trips: 145 },
      { label: "Tue", passengers: 2300, revenue: 11500, trips: 152 },
      { label: "Wed", passengers: 2150, revenue: 10750, trips: 148 },
      { label: "Thu", passengers: 2400, revenue: 12000, trips: 158 },
      { label: "Fri", passengers: 2800, revenue: 14000, trips: 175 },
      { label: "Sat", passengers: 2200, revenue: 11000, trips: 150 },
      { label: "Sun", passengers: 1900, revenue: 9500, trips: 125 }
    ],
    routes: [
      {
        route: "Route 15A",
        trips: 245,
        passengers: 3240,
        revenue: 16200,
        onTime: 87,
        avgOccupancy: 75,
        rating: 4.6
      },
      {
        route: "Route 22B", 
        trips: 198,
        passengers: 2890,
        revenue: 14450,
        onTime: 82,
        avgOccupancy: 68,
        rating: 4.4
      },
      {
        route: "Route 8C",
        trips: 312,
        passengers: 4120,
        revenue: 20600,
        onTime: 79,
        avgOccupancy: 71,
        rating: 4.3
      },
      {
        route: "Route 12D",
        trips: 156,
        passengers: 1980,
        revenue: 9900,
        onTime: 91,
        avgOccupancy: 62,
        rating: 4.7
      }
    ]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
          <p className="text-gray-600">Comprehensive performance insights and metrics</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <Calendar className="w-4 h-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>

          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-40">
              <Filter className="w-4 h-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="overview">Overview</SelectItem>
              <SelectItem value="routes">Routes</SelectItem>
              <SelectItem value="financial">Financial</SelectItem>
              <SelectItem value="operational">Operational</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { title: "Total Trips", value: reportData.overview.totalTrips, icon: Activity, color: "blue", trend: 8.2 },
          { title: "Total Passengers", value: reportData.overview.totalPassengers, icon: Users, color: "green", trend: 12.5 },
          { title: "Total Revenue", value: reportData.overview.totalRevenue, icon: DollarSign, color: "purple", trend: 15.3 },
          { title: "Avg Occupancy", value: reportData.overview.avgOccupancy, icon: MapPin, color: "orange", trend: -2.1 },
          { title: "On-Time %", value: reportData.overview.onTimePerformance, icon: Clock, color: "indigo", trend: 3.7 },
          { title: "Fuel Usage", value: reportData.overview.fuelConsumption, icon: Fuel, color: "teal", trend: -5.2 }
        ].map(metric => (
          <Card key={metric.title} className={`p-6 bg-gradient-to-br from-${metric.color}-50 to-${metric.color}-100 border-${metric.color}-200`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className={`w-10 h-10 bg-${metric.color}-500 rounded-lg flex items-center justify-center`}>
                  <metric.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">{metric.title}</h3>
              </div>
              <Badge className={`bg-${metric.trend >= 0 ? 'green' : 'red'}-500 text-white`}>
                {metric.trend >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                {Math.abs(metric.trend)}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className={`text-3xl font-bold text-${metric.color}-900`}>
                {metric.title === "Total Revenue" ? `₹${metric.value.toLocaleString()}` : metric.value.toLocaleString()}
              </div>
              <div className={`text-sm text-${metric.color}-700`}>
                {metric.trend >= 0 ? `+${Math.round(metric.value * metric.trend / 100)} from last ${timeRange}` :
                `${Math.round(metric.value * metric.trend / 100)} from last ${timeRange}`}
              </div>
              <Progress value={Math.min(metric.value, 100)} className="h-2" />
            </div>
          </Card>
        ))}
      </div>

      {/* Weekly Trends */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-xl font-semibold text-gray-900">Weekly Performance Trends</h3>
          </div>
          <div className="flex items-center gap-4 text-sm flex-wrap">
            {["Passengers", "Revenue", "Trips"].map((label, idx) => {
              const color = idx === 0 ? "blue" : idx === 1 ? "green" : "purple"
              return (
                <div key={label} className="flex items-center gap-2">
                  <div className={`w-3 h-3 bg-${color}-500 rounded-full`} />
                  <span>{label}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-4">
          {reportData.trends.map(day => (
            <div key={day.label} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="w-12 text-sm font-medium text-gray-600">{day.label}</div>
              <div className="flex-1 grid grid-cols-3 gap-2">
                {[
                  { value: day.passengers, max: 3000, color: "blue" },
                  { value: day.revenue, max: 15000, color: "green" },
                  { value: day.trips, max: 200, color: "purple" }
                ].map((metric, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{["Passengers", "Revenue", "Trips"][idx]}</span>
                      <span className="font-medium">{metric.color === "green" ? `₹${metric.value.toLocaleString()}` : metric.value}</span>
                    </div>
                    <div className={`w-full bg-${metric.color}-100 rounded-full h-2`}>
                      <div className={`bg-${metric.color}-500 h-2 rounded-full`} style={{ width: `${(metric.value / metric.max) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Route Performance */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <h3 className="text-xl font-semibold text-gray-900">Route Performance Analysis</h3>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            Export Routes
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="border-b border-gray-200">
              <tr className="text-left">
                {["Route","Trips","Passengers","Revenue","On-Time","Occupancy","Rating","Performance"].map(header => (
                  <th key={header} className="pb-3 text-sm font-medium text-gray-600">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reportData.routes.map(route => (
                <tr key={route.route} className="hover:bg-gray-50">
                  <td className="py-4 font-medium text-gray-900">{route.route}</td>
                  <td className="py-4 text-gray-700">{route.trips}</td>
                  <td className="py-4 text-gray-700">{route.passengers.toLocaleString()}</td>
                  <td className="py-4 text-gray-700">₹{route.revenue.toLocaleString()}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <span>{route.onTime}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div className={`h-2 rounded-full ${route.onTime >= 85 ? 'bg-green-500' : route.onTime >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${route.onTime}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <span>{route.avgOccupancy}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${route.avgOccupancy}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">★</span>
                      <span>{route.rating}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <Badge className={route.onTime >= 85 && route.rating >= 4.5 ? 'bg-green-100 text-green-800' : route.onTime >= 70 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}>
                      {route.onTime >= 85 && route.rating >= 4.5 ? 'Excellent' : route.onTime >= 70 ? 'Good' : 'Needs Attention'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
