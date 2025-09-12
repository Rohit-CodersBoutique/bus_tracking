"use client"

import { useState } from "react"
import { Button } from "../../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Bus, Phone, Shield } from "lucide-react"
import Link from "next/link"

export default function AuthPage() {
  const [step, setStep] = useState("phone")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [otp, setOtp] = useState("")

  const handleSendOTP = () => {
    if (phoneNumber.length === 10) {
      setStep("otp")
    }
  }

  const handleVerifyOTP = () => {
    if (otp.length === 6) {
      // Redirect to dashboard
      window.location.href = "/dashboard"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Bus className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Welcome to Phoenicia</CardTitle>
          <CardDescription>
            {step === "phone" ? "Enter your mobile number to get started" : "Enter the OTP sent to your mobile"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === "phone" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="phone">Mobile Number</Label>
                <div className="flex">
                  <div className="flex items-center px-3 border border-r-0 rounded-l-md bg-muted text-sm">+91</div>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Enter 10-digit mobile number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="rounded-l-none"
                  />
                </div>
              </div>
              <Button onClick={handleSendOTP} className="w-full" disabled={phoneNumber.length !== 10}>
                <Phone className="mr-2 h-4 w-4" />
                Send OTP
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="otp">Enter OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="text-center text-lg tracking-widest"
                />
                <p className="text-sm text-muted-foreground text-center">OTP sent to +91 {phoneNumber}</p>
              </div>
              <Button onClick={handleVerifyOTP} className="w-full" disabled={otp.length !== 6}>
                <Shield className="mr-2 h-4 w-4" />
                Verify & Continue
              </Button>
              <Button variant="outline" onClick={() => setStep("phone")} className="w-full">
                Change Number
              </Button>
            </>
          )}

          <div className="text-center pt-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
              ← Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
