"use client"

import { useState } from "react"
import { DashboardHeader } from "../../components/dashboard/dashboard-header"
import { RouteSelector } from "../../components/booking/route-selector"
import { BusSchedule } from "../../components/booking/bus-schedule"
import { BookingConfirmation } from "../../components/booking/booking-confirmation"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { ArrowLeft, Ticket } from "lucide-react"

// Possible booking steps: "route", "schedule", "confirmation"
export default function BookPage() {
  const [currentStep, setCurrentStep] = useState("route")
  const [bookingData, setBookingData] = useState({
    origin: "",
    destination: "",
    date: new Date().toISOString().split("T")[0],
    passengers: 1,
    totalFare: 0,
  })

  const handleRouteSelect = (origin, destination, date) => {
    setBookingData({
      ...bookingData,
      origin,
      destination,
      date,
    })
    setCurrentStep("schedule")
  }

  const handleBusSelect = (bus) => {
    setBookingData({
      ...bookingData,
      selectedBus: bus,
      totalFare: (bus?.fare || 0) * bookingData.passengers,
    })
    setCurrentStep("confirmation")
  }

  const handleBack = () => {
    if (currentStep === "schedule") {
      setCurrentStep("route")
    } else if (currentStep === "confirmation") {
      setCurrentStep("schedule")
    }
  }

  const getStepTitle = () => {
    switch (currentStep) {
      case "route":
        return "Select Route"
      case "schedule":
        return "Choose Bus"
      case "confirmation":
        return "Confirm Booking"
      default:
        return "Book Ticket"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto px-4 py-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              {currentStep !== "route" && (
                <Button variant="ghost" size="sm" onClick={handleBack}>
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              )}
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-primary" />
                <CardTitle>{getStepTitle()}</CardTitle>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center gap-2 mt-4">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === "route" ? "bg-primary text-primary-foreground" : "bg-primary/20 text-primary"
                }`}
              >
                1
              </div>
              <div className={`flex-1 h-1 rounded ${currentStep !== "route" ? "bg-primary" : "bg-muted"}`} />
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === "schedule"
                    ? "bg-primary text-primary-foreground"
                    : currentStep === "confirmation"
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                2
              </div>
              <div className={`flex-1 h-1 rounded ${currentStep === "confirmation" ? "bg-primary" : "bg-muted"}`} />
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === "confirmation"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                3
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {currentStep === "route" && <RouteSelector onRouteSelect={handleRouteSelect} />}

            {currentStep === "schedule" && (
              <BusSchedule
                origin={bookingData.origin}
                destination={bookingData.destination}
                date={bookingData.date}
                passengers={bookingData.passengers}
                onBusSelect={handleBusSelect}
                onPassengersChange={(count) => setBookingData({ ...bookingData, passengers: count })}
              />
            )}

            {currentStep === "confirmation" && <BookingConfirmation bookingData={bookingData} />}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
