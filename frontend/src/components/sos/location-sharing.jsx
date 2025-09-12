"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import { MapPin, Share, Copy, CheckCircle, AlertTriangle } from "lucide-react"

// LocationSharingProps interface removed - using plain JavaScript props

export function LocationSharing({ userLocation, isLocationEnabled }) {
  const [emergencyContact, setEmergencyContact] = useState("")
  const [emergencyMessage, setEmergencyMessage] = useState("")
  const [isSharing, setIsSharing] = useState(false)
  const [shareStatus, setShareStatus] = useState("idle")

  const handleShareLocation = async () => {
    if (!userLocation || !emergencyContact) return

    setIsSharing(true)
    setShareStatus("idle")

    try {
      // Simulate sharing location with emergency contact
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // In a real app, this would:
      // 1. Send SMS with location link to emergency contact
      // 2. Create a shareable location link
      // 3. Log the emergency sharing event
      // 4. Notify authorities if needed

      setShareStatus("success")
    } catch (error) {
      setShareStatus("error")
    } finally {
      setIsSharing(false)
    }
  }

  const generateLocationLink = () => {
    if (!userLocation) return ""
    return `https://maps.google.com/maps?q=${userLocation.lat},${userLocation.lng}`
  }

  const copyLocationLink = () => {
    const link = generateLocationLink()
    if (link && navigator.clipboard) {
      navigator.clipboard.writeText(link)
    }
  }

  return (
    <div className="space-y-6">
      {/* Location Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Current Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLocationEnabled && userLocation ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary" />
                <span className="text-primary font-medium">Location Access Enabled</span>
              </div>

              <div className="bg-muted/30 p-3 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Latitude:</span>
                    <p className="font-mono">{userLocation.lat.toFixed(6)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Longitude:</span>
                    <p className="font-mono">{userLocation.lng.toFixed(6)}</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyLocationLink}
                    className="flex items-center gap-2 bg-transparent"
                  >
                    <Copy className="w-3 h-3" />
                    Copy Link
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(generateLocationLink(), "_blank")}
                    className="flex items-center gap-2"
                  >
                    <MapPin className="w-3 h-3" />
                    View on Maps
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-chart-4" />
                <span className="text-chart-4 font-medium">Location Access Disabled</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Please enable location access in your browser settings to use emergency location sharing features.
              </p>
              <Button onClick={() => window.location.reload()} variant="outline" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Enable Location Access
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Emergency Contact Sharing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share className="w-5 h-5" />
            Share Location with Emergency Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="emergency-contact">Emergency Contact Number</Label>
            <Input
              id="emergency-contact"
              type="tel"
              placeholder="+91 98765 43210"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emergency-message">Emergency Message (Optional)</Label>
            <Textarea
              id="emergency-message"
              placeholder="I need help. This is my current location."
              value={emergencyMessage}
              onChange={(e) => setEmergencyMessage(e.target.value)}
              rows={3}
            />
          </div>

          {shareStatus === "success" && (
            <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
              <div className="flex items-center gap-2 text-primary">
                <CheckCircle className="w-4 h-4" />
                <span className="font-medium">Location Shared Successfully</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Your location has been sent to {emergencyContact} via SMS with a Google Maps link.
              </p>
            </div>
          )}

          {shareStatus === "error" && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-medium">Failed to Share Location</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Please check your internet connection and try again.</p>
            </div>
          )}

          <Button
            onClick={handleShareLocation}
            className="w-full"
            disabled={!userLocation || !emergencyContact || isSharing}
          >
            {isSharing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Sharing Location...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Share className="w-4 h-4" />
                Share My Location
              </div>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Safety Tips */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-sm">Safety Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-sm text-muted-foreground space-y-2">
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
              <span>Always keep your phone charged when traveling</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
              <span>Share your travel plans with family or friends</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
              <span>Keep emergency contact numbers easily accessible</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
              <span>Trust your instincts and seek help when needed</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
