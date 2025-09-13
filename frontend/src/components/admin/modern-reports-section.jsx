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

export function ModernReportsSection() {
  const [timeRange, setTimeRange] = useState("week")
  const [reportType, setReportType] = useState("overview")

  const reportData = {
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
    ]
  }

  const routePerformance = [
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
          <p className="text-gray-600">Comprehensive performance insights and metrics</p>
        </div>
        
        <div className="flex items-center gap-3">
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">Total Trips</h3>
            </div>
            <Badge className="bg-green-500 text-white">
              <TrendingUp className="w-3 h-3 mr-1" />
              +8.2%
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="text-3xl font-bold text-blue-900">{reportData.overview.totalTrips.toLocaleString()}</div>
            <div className="text-sm text-blue-700">+156 from last {timeRange}</div>
            <Progress value={78} className="h-2" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">Total Passengers</h3>
            </div>
            <Badge className="bg-green-500 text-white">
              <TrendingUp className="w-3 h-3 mr-1" />
              +12.5%
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="text-3xl font-bold text-green-900">{reportData.overview.totalPassengers.toLocaleString()}</div>
            <div className="text-sm text-green-700">+1,890 from last {timeRange}</div>
            <Progress value={85} className="h-2" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">Total Revenue</h3>
            </div>
            <Badge className="bg-green-500 text-white">
              <TrendingUp className="w-3 h-3 mr-1" />
              +15.3%
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="text-3xl font-bold text-purple-900">₹{reportData.overview.totalRevenue.toLocaleString()}</div>
            <div className="text-sm text-purple-700">+₹9,840 from last {timeRange}</div>
            <Progress value={92} className="h-2" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">Avg Occupancy</h3>
            </div>
            <Badge className="bg-yellow-500 text-white">
              <TrendingDown className="w-3 h-3 mr-1" />
              -2.1%
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="text-3xl font-bold text-orange-900">{reportData.overview.avgOccupancy}%</div>
            <div className="text-sm text-orange-700">-1.4% from last {timeRange}</div>
            <Progress value={reportData.overview.avgOccupancy} className="h-2" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">On-Time %</h3>
            </div>
            <Badge className="bg-green-500 text-white">
              <TrendingUp className="w-3 h-3 mr-1" />
              +3.7%
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="text-3xl font-bold text-indigo-900">{reportData.overview.onTimePerformance}%</div>
            <div className="text-sm text-indigo-700">+2.8% from last {timeRange}</div>
            <Progress value={reportData.overview.onTimePerformance} className="h-2" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
                <Fuel className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">Fuel Usage</h3>
            </div>
            <Badge className="bg-green-500 text-white">
              <TrendingDown className="w-3 h-3 mr-1" />
              -5.2%
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="text-3xl font-bold text-teal-900">{reportData.overview.fuelConsumption}L</div>
            <div className="text-sm text-teal-700">-128L from last {timeRange}</div>
            <Progress value={68} className="h-2" />
          </div>
        </Card>
      </div>

      {/* Weekly Trends Chart */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-xl font-semibold text-gray-900">Weekly Performance Trends</h3>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              <span>Passengers</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
              <span>Revenue</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full" />
              <span>Trips</span>
            </div>
          </div>
        </div>

        {/* Simple Bar Chart Representation */}
        <div className="space-y-4">
          {reportData.trends.map((day, index) => (
            <div key={day.label} className="flex items-center gap-4">
              <div className="w-12 text-sm font-medium text-gray-600">{day.label}</div>
              
              <div className="flex-1 grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Passengers</span>
                    <span className="font-medium">{day.passengers.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-blue-100 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(day.passengers / 3000) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Revenue</span>
                    <span className="font-medium">₹{day.revenue.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-green-100 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(day.revenue / 15000) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Trips</span>
                    <span className="font-medium">{day.trips}</span>
                  </div>
                  <div className="w-full bg-purple-100 rounded-full h-2">
                    <div 
                      className="bg-purple-500 h-2 rounded-full" 
                      style={{ width: `${(day.trips / 200) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Route Performance Table */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Route Performance Analysis</h3>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            Export Routes
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr className="text-left">
                <th className="pb-3 text-sm font-medium text-gray-600">Route</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Trips</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Passengers</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Revenue</th>
                <th className="pb-3 text-sm font-medium text-gray-600">On-Time</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Occupancy</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Rating</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {routePerformance.map((route, index) => (
                <tr key={route.route} className="hover:bg-gray-50">
                  <td className="py-4">
                    <div className="font-medium text-gray-900">{route.route}</div>
                  </td>
                  <td className="py-4 text-gray-700">{route.trips}</td>
                  <td className="py-4 text-gray-700">{route.passengers.toLocaleString()}</td>
                  <td className="py-4 text-gray-700">₹{route.revenue.toLocaleString()}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">{route.onTime}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${route.onTime >= 85 ? 'bg-green-500' : route.onTime >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${route.onTime}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">{route.avgOccupancy}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${route.avgOccupancy}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">★</span>
                      <span className="text-gray-700">{route.rating}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <Badge className={
                      route.onTime >= 85 && route.rating >= 4.5 ? 'bg-green-100 text-green-800' :
                      route.onTime >= 70 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {route.onTime >= 85 && route.rating >= 4.5 ? 'Excellent' :
                       route.onTime >= 70 ? 'Good' : 'Needs Attention'}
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