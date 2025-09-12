"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Separator } from "../ui/separator"
import { Badge } from "../ui/badge"
import {
  CheckCircle,
  CreditCard,
  Smartphone,
  QrCode,
  Download,
  Share,
  MapPin,
  Clock,
  Users,
  IndianRupee,
} from "lucide-react"

export function BookingConfirmation({ bookingData }) {
  const [isBooked, setIsBooked] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [passengerName, setPassengerName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("upi")

  const handleBooking = async () => {
    if (!passengerName || !phoneNumber) return

    setIsLoading(true)
    // Simulate booking API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsLoading(false)
    setIsBooked(true)
  }

  if (isBooked) {
    const bookingId = `PHX${Date.now().toString().slice(-6)}`

    return (
      <div className="space-y-6">
        {/* Success Message */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-center">
            <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-primary mb-2">Booking Confirmed!</h2>
            <p className="text-muted-foreground">Your ticket has been booked successfully</p>
          </CardContent>
        </Card>

        {/* Ticket Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              Digital Ticket
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* QR Code Placeholder */}
            <div className="flex justify-center">
              <div className="w-32 h-32 bg-muted rounded-lg flex items-center justify-center">
                <QrCode className="w-16 h-16 text-muted-foreground" />
              </div>
            </div>

            <div className="text-center">
              <p className="font-mono text-lg font-bold">{bookingId}</p>
              <p className="text-sm text-muted-foreground">Booking Reference</p>
            </div>

            <Separator />

            {/* Trip Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Route</span>
                <span className="font-medium">{bookingData.selectedBus?.route}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">From</span>
                <span className="font-medium">{bookingData.origin}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">To</span>
                <span className="font-medium">{bookingData.destination}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Date</span>
                <span className="font-medium">{new Date(bookingData.date).toLocaleDateString("en-IN")}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Departure</span>
                <span className="font-medium">{bookingData.selectedBus?.departure}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Passengers</span>
                <span className="font-medium">{bookingData.passengers}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Fare</span>
                <span className="font-bold text-lg">₹{bookingData.totalFare}</span>
              </div>
            </div>

            <Separator />

            {/* Passenger Details */}
            <div className="space-y-2">
              <h4 className="font-medium">Passenger Details</h4>
              <div className="bg-muted/30 p-3 rounded-lg">
                <p className="font-medium">{passengerName}</p>
                <p className="text-sm text-muted-foreground">{phoneNumber}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-4">
              <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                Download
              </Button>
              <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                <Share className="w-4 h-4" />
                Share
              </Button>
            </div>

            {/* Important Notes */}
            <div className="bg-muted/30 p-3 rounded-lg">
              <h5 className="font-medium text-sm mb-2">Important Notes:</h5>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Please arrive at the pickup point 10 minutes before departure</li>
                <li>• Show this QR code to the conductor for verification</li>
                <li>• Cancellation allowed up to 2 hours before departure</li>
                <li>• Keep your phone charged for digital ticket access</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Booking Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Booking Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-primary" />
              <div>
                <p className="font-medium">{bookingData.origin}</p>
                <p className="text-sm text-muted-foreground">Pickup</p>
              </div>
            </div>
            <div className="text-center">
              <Badge variant="outline">{bookingData.selectedBus?.route}</Badge>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-medium">{bookingData.destination}</p>
                <p className="text-sm text-muted-foreground">Drop-off</p>
              </div>
              <MapPin className="w-4 h-4 text-secondary" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Clock className="w-3 h-3" />
                <span className="text-sm font-medium">{bookingData.selectedBus?.departure}</span>
              </div>
              <p className="text-xs text-muted-foreground">Departure</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Users className="w-3 h-3" />
                <span className="text-sm font-medium">{bookingData.passengers}</span>
              </div>
              <p className="text-xs text-muted-foreground">Passengers</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <IndianRupee className="w-3 h-3" />
                <span className="text-sm font-medium">{bookingData.totalFare}</span>
              </div>
              <p className="text-xs text-muted-foreground">Total Fare</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Passenger Information */}
      <Card>
        <CardHeader>
          <CardTitle>Passenger Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="passenger-name">Full Name</Label>
            <Input
              id="passenger-name"
              placeholder="Enter passenger name"
              value={passengerName}
              onChange={(e) => setPassengerName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Mobile Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter mobile number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Method
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center space-x-2">
              <input
                type="radio"
                id="upi"
                name="payment"
                value="upi"
                checked={paymentMethod === "upi"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-4 h-4"
              />
              <label htmlFor="upi" className="flex items-center gap-2 cursor-pointer">
                <Smartphone className="w-4 h-4" />
                UPI Payment
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="radio"
                id="card"
                name="payment"
                value="card"
                checked={paymentMethod === "card"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-4 h-4"
              />
              <label htmlFor="card" className="flex items-center gap-2 cursor-pointer">
                <CreditCard className="w-4 h-4" />
                Credit/Debit Card
              </label>
            </div>
          </div>

          <div className="bg-muted/30 p-3 rounded-lg">
            <p className="text-sm text-muted-foreground">
              💡 Secure payment powered by Razorpay. Your payment information is encrypted and safe.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Confirm Booking Button */}
      <Button
        onClick={handleBooking}
        className="w-full"
        size="lg"
        disabled={isLoading || !passengerName || !phoneNumber}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            Processing Payment...
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Pay ₹{bookingData.totalFare} & Confirm Booking
          </div>
        )}
      </Button>
    </div>
  )
}
