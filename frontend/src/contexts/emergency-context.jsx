"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { EmergencyAPI } from "../lib/api"
import io from "socket.io-client"

const EmergencyContext = createContext()

export function useEmergency() {
  const context = useContext(EmergencyContext)
  if (!context) {
    throw new Error("useEmergency must be used within an EmergencyContextProvider")
  }
  return context
}

export function EmergencyContextProvider({ children }) {
  const [emergencyAlerts, setEmergencyAlerts] = useState([])

  const [newAlertSound] = useState(() => {
    if (typeof window !== "undefined") {
      // Create a simple emergency alert sound using Web Audio API
      const createEmergencySound = () => {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)()
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()
        
        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1)
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2)
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
        
        oscillator.start(audioContext.currentTime)
        oscillator.stop(audioContext.currentTime + 0.5)
      }
      
      return {
        play: () => {
          try {
            createEmergencySound()
          } catch (error) {
            console.error('Failed to play emergency sound:', error)
          }
        }
      }
    }
    return null
  })

  // Load real emergency data from API and setup Socket.IO
  useEffect(() => {
    const loadEmergencyData = async () => {
      try {
        const response = await EmergencyAPI.getEmergencyList()
        if (response.data && response.data.emergencies) {
          setEmergencyAlerts(response.data.emergencies)
        } else {
          // Start with empty array - only show real alerts
          setEmergencyAlerts([])
        }
      } catch (error) {
        console.error('Failed to load emergency data:', error)
        // Start with empty array instead of dummy data
        setEmergencyAlerts([])
      }
    }

    loadEmergencyData()

    // Set up Socket.IO for real-time emergency alerts
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001")
    
    socket.on("connect", () => {
      console.log("Emergency context connected to Socket.IO")
    })

    socket.on("emergency-alert", (alertData) => {
      console.log("Received real emergency alert:", alertData)
      addEmergencyAlert(alertData)
    })

    socket.on("sos-alert", (alertData) => {
      console.log("Received SOS alert:", alertData)
      // Convert SOS alert to standard format
      const standardAlert = {
        type: "SOS Alert",
        priority: "critical",
        category: "incident",
        hasAudio: alertData.audioFileName ? true : false,
        audioFileName: alertData.audioFileName,
        ...alertData
      }
      addEmergencyAlert(standardAlert)
    })

    socket.on("disconnect", () => {
      console.log("Emergency context disconnected from Socket.IO")
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  // Add new emergency alert
  const addEmergencyAlert = (alertData) => {
    const newAlert = {
      id: `EMG${String(Date.now()).slice(-6)}`,
      timestamp: new Date().toISOString(),
      status: "active",
      priority: alertData.priority || "high",
      isNew: true,
      responseTime: null,
      assignedOfficer: null,
      ...alertData
    }

    setEmergencyAlerts(prev => [newAlert, ...prev])
    
    // Play notification sound
    if (newAlertSound) {
      newAlertSound.play()
    }

    // Show browser notification if permitted
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(`🚨 ${newAlert.type}`, {
        body: `${newAlert.description}\nLocation: ${newAlert.location}`,
        icon: '/bus-icon.png',
        tag: newAlert.id
      })
    }

    // Mark as not new after 10 seconds
    setTimeout(() => {
      setEmergencyAlerts(prev => 
        prev.map(alert => 
          alert.id === newAlert.id 
            ? { ...alert, isNew: false }
            : alert
        )
      )
    }, 10000)
  }

  // Update alert status
  const updateAlertStatus = (alertId, updates) => {
    setEmergencyAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, ...updates, isNew: false }
          : alert
      )
    )
  }

  // Mark alert as resolved
  const resolveAlert = (alertId) => {
    updateAlertStatus(alertId, { 
      status: "resolved", 
      responseTime: new Date().toISOString() 
    })
  }

  // Assign officer to alert
  const assignOfficer = (alertId, officerName) => {
    updateAlertStatus(alertId, { 
      assignedOfficer: officerName,
      status: "responding" 
    })
  }

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  const value = {
    emergencyAlerts,
    addEmergencyAlert,
    updateAlertStatus,
    resolveAlert,
    assignOfficer,
    activeAlertsCount: emergencyAlerts.filter(alert => alert.status === "active").length,
    criticalAlertsCount: emergencyAlerts.filter(alert => alert.priority === "critical" && alert.status === "active").length
  }

  return (
    <EmergencyContext.Provider value={value}>
      {children}
    </EmergencyContext.Provider>
  )
}

// Export alias for convenience
export const EmergencyProvider = EmergencyContextProvider