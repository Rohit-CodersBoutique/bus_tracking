"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { Card, CardContent } from "../ui/card"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Clock, Users, IndianRupee, Zap, MapPin } from "lucide-react"

// Props: origin, destination, date, passengers, onBusSelect, onPassengersChange

const mockSchedule = [
  {
    id: "BUS001",
    route: "Route 15A",
    departure: "08:30",
    arrival: "09:15",
    duration: "45 min",
    fare: 25,
    seatsAvailable: 12,
    amenities: ["AC", "WiFi"],
    status: "on-time",
  },
  {
    id: "BUS002",
    route: "Route 22B",
    departure: "09:15",
    arrival: "10:05",
    duration: "50 min",
    fare: 30,
    seatsAvailable: 8,
    amenities: ["AC", "USB"],
    status: "delayed",
  },
  {
    id: "BUS003",
    route: "Route 8C",
    departure: "10:00",
    arrival: "10:40",
    duration: "40 min",
    fare: 22,
    seatsAvailable: 15,
    amenities: ["Non-AC"],
    status: "on-time",
  },
  {
    id: "BUS004",
    route: "Route 12D",
    departure: "11:30",
    arrival: "12:20",
    duration: "50 min",
    fare: 28,
    seatsAvailable: 5,
    amenities: ["AC", "WiFi", "USB"],
    status: "on-time",
  },
]

export function BusSchedule({
  origin,
  destination,
  date,
  passengers,
  onBusSelect,
  onPassengersChange,
}) {
  const [sortBy, setSortBy] = useState("departure")

  const sortedSchedule = [...mockSchedule].sort((a, b) => {
    switch (sortBy) {
      case "fare":
        return a.fare - b.fare
      case "duration":
        return Number.parseInt(a.duration) - Number.parseInt(b.duration)
      case "departure":
      default:
        return a.departure.localeCompare(b.departure)
    }
  })

  const getStatusColor = (status) => {
    switch (status) {
      case "on-time":
        return "bg-primary text-primary-foreground"
      case "delayed":
        return "bg-chart-4 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      {/* Trip Summary */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-medium">{origin}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-secondary" />
              <span className="font-medium">{destination}</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {new Date(date).toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span>
              {passengers} passenger{passengers > 1 ? "s" : ""}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Passengers:</span>
          <Select value={passengers.toString()} onValueChange={(value) => onPassengersChange(Number.parseInt(value))}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Sort by:</span>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="departure">Departure</SelectItem>
              <SelectItem value="fare">Price</SelectItem>
              <SelectItem value="duration">Duration</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bus Schedule */}
      <div className="space-y-3">
        <h3 className="font-medium flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          Available Buses ({sortedSchedule.length})
        </h3>

        {sortedSchedule.map((bus) => (
          <Card key={bus.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div>
                    <h4 className="font-medium">{bus.route}</h4>
                    <p className="text-sm text-muted-foreground">{bus.duration}</p>
                  </div>
                  <Badge className={`${getStatusColor(bus.status)}`}>{bus.status}</Badge>
                </div>

                <div className="text-right">
                  <div className="flex items-center gap-1 text-lg font-bold">
                    <IndianRupee className="w-4 h-4" />
                    {bus.fare * passengers}
                  </div>
                  <p className="text-xs text-muted-foreground">₹{bus.fare} per person</p>
                </div>
              </div>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <Clock className="w-3 h-3" />
                      {bus.departure}
                    </div>
                    <p className="text-xs text-muted-foreground">Departure</p>
                  </div>

                  <div className="flex-1 h-px bg-border relative">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-background px-2 text-xs text-muted-foreground">{bus.duration}</div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <Clock className="w-3 h-3" />
                      {bus.arrival}
                    </div>
                    <p className="text-xs text-muted-foreground">Arrival</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm">
                    <Users className="w-3 h-3 text-muted-foreground" />
                    <span>{bus.seatsAvailable} seats left</span>
                  </div>

                  <div className="flex gap-1">
                    {bus.amenities.map((amenity) => (
                      <Badge key={amenity} variant="outline" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() =>
                    onBusSelect({
                      id: bus.id,
                      route: bus.route,
                      departure: bus.departure,
                      arrival: bus.arrival,
                      fare: bus.fare,
                      seatsAvailable: bus.seatsAvailable,
                    })
                  }
                  disabled={bus.seatsAvailable < passengers}
                >
                  Select
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
