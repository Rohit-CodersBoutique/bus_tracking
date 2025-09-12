"use client"

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Clock, MapPin, Phone, CheckCircle, AlertTriangle, Eye } from "lucide-react"

const emergencyHistory = [
  {
    id: "EMG001",
    type: "Police Alert",
    date: "2024-01-15",
    time: "14:30",
    location: "Near City Mall, Indore",
    status: "resolved",
    responseTime: "6 min",
    description: "Suspicious activity reported on Bus Route 15A",
    busId: "BUS001",
  },
  {
    id: "EMG002",
    type: "Medical Emergency",
    date: "2024-01-10",
    time: "09:45",
    location: "University Gate, Indore",
    status: "resolved",
    responseTime: "8 min",
    description: "Passenger medical assistance requested",
    busId: "BUS003",
  },
  {
    id: "EMG003",
    type: "Location Shared",
    date: "2024-01-08",
    time: "18:20",
    location: "Railway Station, Indore",
    status: "completed",
    responseTime: "Immediate",
    description: "Location shared with emergency contact",
    busId: null,
  },
]

export function EmergencyHistory() {
  const getStatusColor = (status) => {
    switch (status) {
      case "resolved":
        return "bg-primary text-primary-foreground"
      case "completed":
        return "bg-secondary text-secondary-foreground"
      case "pending":
        return "bg-chart-4 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case "Police Alert":
        return <AlertTriangle className="w-4 h-4" />
      case "Medical Emergency":
        return <Phone className="w-4 h-4" />
      case "Location Shared":
        return <MapPin className="w-4 h-4" />
      default:
        return <AlertTriangle className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-4">
      {emergencyHistory.length > 0 ? (
        emergencyHistory.map((emergency) => (
          <Card key={emergency.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                    {getTypeIcon(emergency.type)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{emergency.type}</h3>
                    <p className="text-sm text-muted-foreground">ID: {emergency.id}</p>
                  </div>
                </div>
                <Badge className={getStatusColor(emergency.status)}>{emergency.status}</Badge>
              </div>

              <div className="space-y-2 mb-4">
                <p className="text-sm">{emergency.description}</p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span>
                      {emergency.date} at {emergency.time}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-muted-foreground" />
                    <span>{emergency.location}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 text-primary" />
                    <span>Response: {emergency.responseTime}</span>
                  </div>
                  {emergency.busId && (
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Bus:</span>
                      <span className="font-mono">{emergency.busId}</span>
                    </div>
                  )}
                </div>
              </div>

              <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                <Eye className="w-3 h-3" />
                View Details
              </Button>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No Emergency History</h3>
            <p className="text-sm text-muted-foreground">
              You haven't used any emergency services yet. We hope it stays that way!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Emergency Guidelines */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm">Emergency Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-destructive/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-destructive">1</span>
              </div>
              <div>
                <p className="font-medium">Stay Calm</p>
                <p className="text-muted-foreground">Take a deep breath and assess the situation clearly.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-destructive/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-destructive">2</span>
              </div>
              <div>
                <p className="font-medium">Share Location</p>
                <p className="text-muted-foreground">Always share your location when requesting emergency help.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-destructive/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-destructive">3</span>
              </div>
              <div>
                <p className="font-medium">Provide Details</p>
                <p className="text-muted-foreground">Give clear information about the emergency and your situation.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-destructive/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-destructive">4</span>
              </div>
              <div>
                <p className="font-medium">Follow Instructions</p>
                <p className="text-muted-foreground">
                  Listen carefully to emergency responders and follow their guidance.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
