"use client"

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Progress } from "../ui/progress"
import { Clock, Users, MapPin, Navigation, AlertTriangle, CheckCircle, Zap, Phone } from "lucide-react"

/**
 * @typedef {Object} BusStop
 * @property {string} id
 * @property {string} name
 * @property {string} eta
 * @property {"completed" | "current" | "upcoming"} status
 * @property {number} [delay]
 */

/**
 * @typedef {Object} BusDetailsProps
 * @property {Object} bus
 * @property {string} bus.id
 * @property {string} bus.route
 * @property {number} bus.lat
 * @property {number} bus.lng
 * @property {number} bus.heading
 * @property {number} bus.speed
 * @property {"Low" | "Medium" | "High"} bus.occupancy
 * @property {string} bus.eta
 * @property {"on-time" | "delayed" | "breakdown"} bus.status
 * @property {string} bus.nextStop
 * @property {string} bus.driver
 * @property {number} bus.capacity
 * @property {number} bus.currentPassengers
 * @property {BusStop[]} bus.stops
 * @property {Function} onTrack
 */

export function BusDetailsCard({ bus, onTrack }) {
  const getStatusColor = (status) => {
    switch (status) {
      case "on-time":
        return "bg-primary text-primary-foreground"
      case "delayed":
        return "bg-chart-4 text-white"
      case "breakdown":
        return "bg-destructive text-destructive-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getOccupancyColor = (occupancy) => {
    switch (occupancy) {
      case "Low":
        return "text-primary"
      case "Medium":
        return "text-chart-4"
      case "High":
        return "text-destructive"
      default:
        return "text-muted-foreground"
    }
  }

  const occupancyPercentage = ((bus.currentPassengers || 0) / (bus.capacity || 1)) * 100

  const getOccupancyLevel = (percentage) => {
    if (percentage < 30) return "Low"
    if (percentage < 70) return "Medium"
    return "High"
  }

  const currentStopIndex = (bus.stops || []).findIndex((stop) => stop.status === "current")
  const progressPercentage = currentStopIndex >= 0 ? ((currentStopIndex + 1) / ((bus.stops || []).length)) * 100 : 0

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Navigation className="w-5 h-5 text-primary" />
              {bus.route || 'Unknown Route'}
            </CardTitle>
            <p className="text-sm text-muted-foreground">Driver: {bus.driver || 'Unknown Driver'}</p>
          </div>
          <Badge className={`${getStatusColor(bus.status || 'unknown')}`}>{bus.status || 'Unknown'}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Current Status */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4" />
              <span>Next Stop ETA</span>
            </div>
            <p className="text-2xl font-bold text-primary">{bus.eta || 'N/A'}</p>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {bus.nextStop || 'Unknown Stop'}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Users className="w-4 h-4" />
              <span>Occupancy</span>
            </div>
            <p className={`text-2xl font-bold ${getOccupancyColor(getOccupancyLevel(occupancyPercentage))}`}>{getOccupancyLevel(occupancyPercentage)}</p>
            <div className="space-y-1">
              <Progress value={occupancyPercentage} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {bus.currentPassengers}/{bus.capacity} passengers
              </p>
            </div>
          </div>
        </div>

        {/* Route Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm">Route Progress</h4>
            <span className="text-xs text-muted-foreground">{Math.round(progressPercentage)}% complete</span>
          </div>

          <Progress value={progressPercentage} className="h-2" />

          <div className="space-y-2 max-h-32 overflow-y-auto">
            {bus.stops.map((stop, index) => (
              <div key={stop.id} className="flex items-center gap-3 text-sm">
                <div className="flex-shrink-0">
                  {stop.status === "completed" && <CheckCircle className="w-4 h-4 text-primary" />}
                  {stop.status === "current" && <div className="w-4 h-4 bg-secondary rounded-full animate-pulse" />}
                  {stop.status === "upcoming" && <div className="w-4 h-4 border-2 border-muted rounded-full" />}
                </div>

                <div className="flex-1">
                  <p className={`${stop.status === "current" ? "font-medium" : ""}`}>{stop.name}</p>
                  {stop.status !== "completed" && (
                    <p className="text-xs text-muted-foreground">
                      ETA: {stop.eta}
                      {stop.delay && stop.delay > 0 && (
                        <span className="text-chart-4 ml-1">(+{stop.delay}min delay)</span>
                      )}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Stats */}
        <div className="grid grid-cols-3 gap-4 p-3 bg-muted/30 rounded-lg">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <Zap className="w-3 h-3" />
              Speed
            </div>
            <p className="font-semibold">{bus.speed || 0} km/h</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <Navigation className="w-3 h-3" />
              Heading
            </div>
            <p className="font-semibold">{bus.heading || 0}°</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <MapPin className="w-3 h-3" />
              Location
            </div>
            <p className="font-semibold text-xs">
              {bus.position ? `${bus.position[0].toFixed(3)}, ${bus.position[1].toFixed(3)}` : 'N/A'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button onClick={onTrack} className="flex-1">
            <MapPin className="w-4 h-4 mr-2" />
            Track on Map
          </Button>
          <Button variant="outline" size="icon">
            <Phone className="w-4 h-4" />
          </Button>
        </div>

        {/* Alerts */}
        {bus.status === "delayed" && (
          <div className="flex items-center gap-2 p-3 bg-chart-4/10 border border-chart-4/20 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-chart-4" />
            <div className="text-sm">
              <p className="font-medium text-chart-4">Service Delay</p>
              <p className="text-muted-foreground">
                Bus is running 8 minutes behind schedule due to traffic congestion.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
