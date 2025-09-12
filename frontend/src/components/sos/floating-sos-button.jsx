"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import { useRouter } from "next/navigation"

export function FloatingSOSButton() {
  const [tapCount, setTapCount] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (tapCount === 1) {
      const timer = setTimeout(() => {
        setTapCount(0)
      }, 3000) // Reset after 3 seconds

      return () => clearTimeout(timer)
    } else if (tapCount >= 2) {
      setShowConfirm(true)
      setTapCount(0)
    }
  }, [tapCount])

  const handleSOSClick = () => {
    setTapCount((prev) => prev + 1)
  }

  const handleConfirmSOS = () => {
    setShowConfirm(false)
    // In a real app, this would immediately:
    // 1. Get current location
    // 2. Send alert to nearest police control room
    // 3. Include bus ID if user is on a bus
    // 4. Send user's phone number
    router.push("/sos")
  }

  const handleCancelSOS = () => {
    setShowConfirm(false)
    setTapCount(0)
  }

  return (
    <>
      {/* Floating SOS Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={handleSOSClick}
          size="lg"
          className="w-16 h-16 rounded-full bg-destructive hover:bg-destructive/90 shadow-lg animate-pulse"
        >
          <AlertTriangle className="w-8 h-8" />
        </Button>

        {tapCount === 1 && (
          <div className="absolute -top-12 right-0 bg-background border border-border rounded-lg px-3 py-1 shadow-lg">
            <p className="text-xs text-muted-foreground whitespace-nowrap">Tap again to activate SOS</p>
          </div>
        )}
      </div>

      {/* SOS Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg p-6 max-w-sm w-full shadow-xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-xl font-bold text-destructive mb-2">Emergency Alert</h2>
              <p className="text-sm text-muted-foreground">
                This will send your location and details to the nearest police control room. Are you sure you want to
                proceed?
              </p>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleCancelSOS} variant="outline" className="flex-1 bg-transparent">
                Cancel
              </Button>
              <Button onClick={handleConfirmSOS} variant="destructive" className="flex-1">
                Send Alert
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
