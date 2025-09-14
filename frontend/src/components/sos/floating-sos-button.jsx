"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import { useRouter } from "next/navigation"
import { EnhancedSOSDialog } from "./enhanced-sos-dialog"

export function FloatingSOSButton() {
  const [tapCount, setTapCount] = useState(0)
  const [showEnhancedDialog, setShowEnhancedDialog] = useState(false)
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
      setShowEnhancedDialog(true)
      setTapCount(0)
      setIsAnimating(false)
    }
  }, [tapCount])

  const handleSOSClick = () => {
    setTapCount((prev) => prev + 1)
  }

  const handleDialogClose = () => {
    setShowEnhancedDialog(false)
    setTapCount(0)
  }

  const handleDialogConfirm = async (result) => {
    setShowEnhancedDialog(false)
    
    if (result.success) {
      alert('🚨 Emergency Alert Sent Successfully!\n\nYour location and details have been shared with the control center. Help is on the way.')
    } else {
      alert('🚨 Emergency Alert Activated!\n\nWe are working to get you help. Your emergency has been recorded and assistance is being contacted.')
    }
    
    router.push('/sos')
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

      {/* Enhanced SOS Dialog */}
      <EnhancedSOSDialog 
        isOpen={showEnhancedDialog}
        onClose={handleDialogClose}
        onConfirm={handleDialogConfirm}
      />
    </>
  )
}
