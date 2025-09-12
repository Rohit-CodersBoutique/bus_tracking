"use client"

import { useState } from "react"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { AlertTriangle, Phone, MapPin, Clock, CheckCircle, Eye } from "lucide-react"

const emergencyAlerts = [
  {
    id: "EMG001",
    type: "SOS Alert",
    priority: "high",
    status: "active",
    timestamp: "2024-01-15 14:30:25",
    busId: "BUS001",
    route: "Route 15A",
    location: "Near City Mall, Indore",
    coordinates: { lat: 22.7196, lng: 75.8577 },
    passengerPhone: "+91-98765-43210",
    description: "Emergency SOS button activated by passenger",
    responseTime: "2 min",
    assignedOfficer: "Officer Rajesh Kumar",
  },
  {
    id: "EMG002",
    type: "Medical Emergency",
    priority: "high",
    status: "responding",
    timestamp: "2024-01-15 13:45:12",
    busId: "BUS003",
    route: "Route 8C",
    location: "University Gate, Indore",
    coordinates: { lat: 22.7156, lng: 75.8648 },
    passengerPhone: "+91-87654-32109",
    description: "Passenger medical assistance required",
    responseTime: "5 min",
    assignedOfficer: "Dr. Priya Sharma",
  },
  {
    id: "EMG003",
    type: "Vehicle Breakdown",
    priority: "medium",
    status: "resolved",
    timestamp: "2024-01-15 12:20:45",
    busId: "BUS002",
    route: "Route 22B",
    location: "Main Station, Indore",
    coordinates: { lat: 22.728, lng: 75.8573 },
    description: "Bus mechanical failure reported",
    responseTime: "15 min",
    assignedOfficer: "Mechanic Amit Patel",
  },
]

export function EmergencyAlerts() {
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedPriority, setSelectedPriority] = useState("all")

  const filteredAlerts = emergencyAlerts.filter((alert) => {
    const statusMatch = selectedStatus === "all" || alert.status === selectedStatus
    const priorityMatch = selectedPriority === "all" || alert.priority === selectedPriority
    return statusMatch && priorityMatch
  })

  const handleResolveAlert = (alertId) => {
    // In real app, this would update the alert status
    console.log("Resolving alert:", alertId)
  }

  const handleCallPassenger = (phone) => {
    if (typeof window !== "undefined") {
      window.location.href = `tel:${phone}`
    }
  }

  const handleViewLocation = (coordinates) => {
    const url = `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}`
    window.open(url, "_blank")
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-destructive text-destructive-foreground"
      case "medium":
        return "bg-chart-4 text-white"
      case "low":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-destructive text-destructive-foreground animate-pulse"
      case "responding":
        return "bg-chart-4 text-white"
      case "resolved":
        return "bg-primary text-primary-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold text-destructive">
                  {emergencyAlerts.filter((a) => a.status === "active").length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive/60" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Responding</p>
                <p className="text-2xl font-bold text-chart-4">
                  {emergencyAlerts.filter((a) => a.status === "responding").length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-chart-4/60" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved Today</p>
                <p className="text-2xl font-bold text-primary">
                  {emergencyAlerts.filter((a) => a.status === "resolved").length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-primary/60" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold text-secondary">4.2 min</p>
              </div>
              <Clock className="w-8 h-8 text-secondary/60" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="responding">Responding</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Priority:</span>
              <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <Card key={alert.id} className="border-l-4 border-l-destructive">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                  <div>
                    <h3 className="font-semibold">{alert.type}</h3>
                    <p className="text-sm text-muted-foreground">Alert ID: {alert.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getPriorityColor(alert.priority)}>{alert.priority}</Badge>
                  <Badge className={getStatusColor(alert.status)}>{alert.status}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-3 h-3" />
                    <span>{alert.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-3 h-3" />
                    <span>{alert.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Bus:</span>
                    <span className="font-mono">{alert.busId}</span>
                    <span>({alert.route})</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-3 h-3" />
                    <span>{alert.passengerPhone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Response Time:</span>
                    <span>{alert.responseTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Assigned:</span>
                    <span>{alert.assignedOfficer}</span>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm bg-muted/30 p-3 rounded-lg">{alert.description}</p>
              </div>

              <div className="flex items-center gap-2">
                {alert.status === "active" && (
                  <Button size="sm" onClick={() => handleResolveAlert(alert.id)}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark Resolved
                  </Button>
                )}

                <Button variant="outline" size="sm" onClick={() => handleCallPassenger(alert.passengerPhone)}>
                  <Phone className="w-4 h-4 mr-2" />
                  Call Passenger
                </Button>

                <Button variant="outline" size="sm" onClick={() => handleViewLocation(alert.coordinates)}>
                  <MapPin className="w-4 h-4 mr-2" />
                  View Location
                </Button>

                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAlerts.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Emergency Alerts</h3>
            <p className="text-sm text-muted-foreground">
              No emergency alerts match your current filters. All systems are running smoothly.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
