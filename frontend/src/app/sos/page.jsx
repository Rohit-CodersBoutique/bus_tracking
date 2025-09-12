"use client"

import { useState, useEffect } from "react"
import { DashboardHeader } from "../../components/dashboard/dashboard-header"
import { EmergencyContacts } from "../../components/sos/emergency-contacts"
import { LocationSharing } from "../../components/sos/location-sharing"
import { EmergencyHistory } from "../../components/sos/emergency-history"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { Phone, MapPin, Clock, Shield } from "lucide-react"

export default function SOSPage() {
  const [userLocation, setUserLocation] = useState(null)
  const [isLocationEnabled, setIsLocationEnabled] = useState(false)

  useEffect(() => {
    // Get user location on page load
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
          setIsLocationEnabled(true)
        },
        (error) => {
          console.error("Location access denied:", error)
          setIsLocationEnabled(false)
        },
      )
    }
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Emergency Header */}
        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Shield className="w-5 h-5" />
              Emergency Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Quick access to emergency services and safety features. Your location will be shared with authorities when
              you request help.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-primary" />
                <span>Location: {isLocationEnabled ? "Enabled" : "Disabled"}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-secondary" />
                <span>Emergency Line: 100</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-chart-3" />
                <span>24/7 Available</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main SOS Content */}
        <Tabs defaultValue="contacts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="contacts">Emergency Contacts</TabsTrigger>
            <TabsTrigger value="location">Location Sharing</TabsTrigger>
            <TabsTrigger value="history">Emergency History</TabsTrigger>
          </TabsList>

          <TabsContent value="contacts">
            <EmergencyContacts userLocation={userLocation} />
          </TabsContent>

          <TabsContent value="location">
            <LocationSharing userLocation={userLocation} isLocationEnabled={isLocationEnabled} />
          </TabsContent>

          <TabsContent value="history">
            <EmergencyHistory />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
