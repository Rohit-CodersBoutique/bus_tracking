"use client"

import { useState } from "react"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Phone, MapPin, Clock, AlertTriangle, CheckCircle } from "lucide-react"

const emergencyServices = [
  {
    id: "police",
    name: "Police Control Room",
    number: "100",
    description: "For crimes, accidents, and general emergencies",
    responseTime: "5-8 min",
    available: true,
    priority: "high",
  },
  {
    id: "medical",
    name: "Medical Emergency",
    number: "108",
    description: "Ambulance and medical assistance",
    responseTime: "8-12 min",
    available: true,
    priority: "high",
  },
  {
    id: "fire",
    name: "Fire Department",
    number: "101",
    description: "Fire emergencies and rescue operations",
    responseTime: "10-15 min",
    available: true,
    priority: "medium",
  },
  {
    id: "women",
    name: "Women Helpline",
    number: "1091",
    description: "24x7 helpline for women in distress",
    responseTime: "Immediate",
    available: true,
    priority: "high",
  },
  {
    id: "transport",
    name: "Transport Authority",
    number: "+91-731-2345678",
    description: "Bus-related emergencies and complaints",
    responseTime: "15-20 min",
    available: true,
    priority: "medium",
  },
]

export function EmergencyContacts({ userLocation }) {
  const [alertSent, setAlertSent] = useState(null)
  const [isLoading, setIsLoading] = useState(null)

  const handleEmergencyCall = async (service) => {
    setIsLoading(service.id)

    // Simulate sending location and user data to authorities
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setIsLoading(null)
    setAlertSent(service.id)

    // In a real app, this would:
    // 1. Send user location to the emergency service
    // 2. Include bus information if user is on a bus
    // 3. Send user's phone number and emergency contact details
    // 4. Create an emergency ticket in the system

    // Simulate phone call
    if (typeof window !== "undefined") {
      window.location.href = `tel:${service.number}`
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-destructive text-destructive-foreground"
      case "medium":
        return "bg-chart-4 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-4">
      {emergencyServices.map((service) => (
        <Card key={service.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-destructive/10 rounded-full flex items-center justify-center">
                  <Phone className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <h3 className="font-semibold">{service.name}</h3>
                  <p className="text-sm text-muted-foreground">{service.description}</p>
                </div>
              </div>
              <Badge className={getPriorityColor(service.priority)}>{service.priority}</Badge>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span className="font-mono">{service.number}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{service.responseTime}</span>
                </div>
                <div className="flex items-center gap-1">
                  {service.available ? (
                    <>
                      <CheckCircle className="w-3 h-3 text-primary" />
                      <span className="text-primary">Available</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3 text-chart-4" />
                      <span className="text-chart-4">Busy</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {alertSent === service.id && (
              <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                <div className="flex items-center gap-2 text-primary">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">Alert Sent Successfully</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Your location and details have been shared with {service.name}. They will contact you shortly.
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={() => handleEmergencyCall(service)}
                className="flex-1"
                variant={service.priority === "high" ? "destructive" : "default"}
                disabled={isLoading === service.id || !service.available}
              >
                {isLoading === service.id ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                    Sending Alert...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Call {service.number}
                  </div>
                )}
              </Button>

              {userLocation && (
                <Button variant="outline" size="icon" title="Share Location">
                  <MapPin className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Important Notice */}
      <Card className="bg-chart-4/5 border-chart-4/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-chart-4 mt-0.5" />
            <div>
              <h4 className="font-medium text-chart-4 mb-1">Important Notice</h4>
              <p className="text-sm text-muted-foreground">
                When you call emergency services, your current location, bus information (if applicable), and registered
                phone number will be automatically shared with authorities to ensure quick response.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
