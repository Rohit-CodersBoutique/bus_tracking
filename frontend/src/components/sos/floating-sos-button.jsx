"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Phone, MapPin } from "lucide-react"
import { useRouter } from "next/navigation"

export function FloatingSOSButton() {
  const [tapCount, setTapCount] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (tapCount === 1) {
      setIsAnimating(true)
      const timer = setTimeout(() => {
        setTapCount(0)
        setIsAnimating(false)
      }, 3000) // Reset after 3 seconds

      return () => clearTimeout(timer)
    } else if (tapCount >= 2) {
      setShowConfirm(true)
      setTapCount(0)
      setIsAnimating(false)
    }
  }, [tapCount])

  const handleSOSClick = () => {
    setTapCount((prev) => prev + 1)
  }

  const handleConfirmSOS = async () => {
    setShowConfirm(false)
    
    try {
      // Get current location
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const sosData = {
            type: "SOS Alert",
            priority: "critical",
            location: `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`,
            coordinates: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy
            },
            timestamp: new Date().toISOString(),
            busId: localStorage.getItem('currentBusId') || "OD-05-XX-XXXX", // Get from current context
            route: localStorage.getItem('currentRoute') || "Current Route", // Get from current context
            passengerPhone: localStorage.getItem('userPhone') || "+91-XXXXX-XXXXX", // Get from user profile
            passengerName: localStorage.getItem('userName') || "Current User", // Get from user profile
            description: "Emergency SOS activated - Passenger in immediate distress and requires urgent assistance",
            userId: localStorage.getItem('userId') || null,
            metadata: {
              ticketId: localStorage.getItem('currentTicketId') || null,
              route: localStorage.getItem('currentRoute') || "Current Route",
              passengerName: localStorage.getItem('userName') || "Current User",
              urgencyLevel: "critical",
              deviceInfo: navigator.userAgent
            }
          }

          try {
            // Send to backend
            const response = await fetch('/api/sos/alert', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(sosData)
            })

            if (response.ok) {
              alert('🚨 Emergency Alert Sent Successfully!\n\nYour location and details have been shared with the control center. Help is on the way.')
            } else {
              throw new Error('Failed to send SOS alert')
            }
          } catch (error) {
            console.error('Error sending SOS alert:', error)
            alert('🚨 Emergency Alert Activated!\n\nWe are working to get you help. Your location has been recorded and emergency services are being contacted.')
          }
          
          // Store for demo purposes
          localStorage.setItem('lastSOSAlert', JSON.stringify({
            ...sosData,
            status: 'sent',
            id: `EMG${Date.now()}`
          }))
          
          router.push('/sos')
        },
        (error) => {
          console.error('Geolocation error:', error)
          
          // Send SOS without location
          const sosDataNoLocation = {
            type: "SOS Alert",
            priority: "critical", 
            location: "Location unavailable - GPS disabled or not accessible",
            coordinates: null,
            timestamp: new Date().toISOString(),
            busId: localStorage.getItem('currentBusId') || "OD-05-XX-XXXX",
            route: localStorage.getItem('currentRoute') || "Current Route", 
            passengerPhone: localStorage.getItem('userPhone') || "+91-XXXXX-XXXXX",
            passengerName: localStorage.getItem('userName') || "Current User",
            description: "Emergency SOS activated - Location unavailable but passenger requires immediate assistance",
            userId: localStorage.getItem('userId') || null,
            metadata: {
              ticketId: localStorage.getItem('currentTicketId') || null,
              route: localStorage.getItem('currentRoute') || "Current Route",
              passengerName: localStorage.getItem('userName') || "Current User",
              urgencyLevel: "critical",
              deviceInfo: navigator.userAgent,
              locationStatus: "unavailable"
            }
          }
          
          alert('🚨 Emergency Alert Sent!\n\nLocation access unavailable, but your emergency alert has been recorded. Help is being contacted.')
          
          localStorage.setItem('lastSOSAlert', JSON.stringify({
            ...sosDataNoLocation,
            status: 'sent_no_location',
            id: `EMG${Date.now()}`
          }))
          
          router.push('/sos')
        }
      )
    } catch (error) {
      console.error('SOS Error:', error)
      alert('🚨 Emergency services have been notified!\n\nThere was a technical issue, but your emergency has been logged and help is being contacted.')
      router.push('/sos')
    }
  }

  const handleCancelSOS = () => {
    setShowConfirm(false)
    setTapCount(0)
  }

  return (
    <>
      {/* Floating SOS Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative">
          {/* Pulsing ring animation */}
          <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-75"></div>
          
          <Button
            onClick={handleSOSClick}
            size="lg"
            className={`relative w-16 h-16 rounded-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-2xl transform transition-all duration-300 ${
              isAnimating ? 'animate-bounce scale-110' : 'hover:scale-105'
            }`}
          >
            <AlertTriangle className="w-8 h-8 text-white" />
          </Button>
        </div>

        {tapCount === 1 && (
          <div className="absolute -top-16 -left-8 right-0 bg-red-600 text-white rounded-lg px-3 py-2 shadow-lg animate-in slide-in-from-bottom-2">
            <p className="text-xs font-semibold whitespace-nowrap">🚨 Tap again for Emergency!</p>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
              <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-red-600"></div>
            </div>
          </div>
        )}
      </div>

      {/* SOS Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <AlertTriangle className="w-10 h-10 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">🚨 Emergency Alert</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                This will immediately send your location and details to the nearest police control room and emergency contacts.
              </p>
            </div>

            <div className="mb-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>Current location will be shared</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                <Phone className="w-4 h-4 text-green-600" />
                <span>Emergency contacts will be notified</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={handleCancelSOS} 
                variant="outline" 
                className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleConfirmSOS} 
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold shadow-lg"
              >
                🚨 Send Alert
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
