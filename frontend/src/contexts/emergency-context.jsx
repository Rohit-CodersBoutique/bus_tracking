"use client"

import { createContext, useContext, useState, useEffect } from "react"

const EmergencyContext = createContext()

export function useEmergency() {
  const context = useContext(EmergencyContext)
  if (!context) {
    throw new Error("useEmergency must be used within an EmergencyContextProvider")
  }
  return context
}

export function EmergencyContextProvider({ children }) {
  const [emergencyAlerts, setEmergencyAlerts] = useState([
    {
      id: "EMG001",
      type: "SOS Alert",
      priority: "critical",
      status: "active",
      timestamp: new Date(Date.now() - 120000).toISOString(), // 2 minutes ago
      busId: "OD-05-AB-1234",
      route: "Angul - Bhubaneswar",
      location: "Near City Mall, Angul",
      coordinates: { lat: 20.8397, lng: 85.0916 },
      passengerPhone: "+91-98765-43210",
      passengerName: "Rajesh Kumar",
      description: "Emergency SOS activated - Passenger in distress",
      responseTime: null,
      assignedOfficer: null,
      isNew: false
    },
    {
      id: "EMG002", 
      type: "Medical Emergency",
      priority: "high",
      status: "responding",
      timestamp: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
      busId: "OD-05-CD-5678",
      route: "City Center Loop",
      location: "Government College, Angul",
      coordinates: { lat: 20.8347, lng: 85.0866 },
      passengerPhone: "+91-87654-32109",
      passengerName: "Priya Sharma",
      description: "Passenger requires medical assistance",
      responseTime: "3 min",
      assignedOfficer: "Dr. Amit Patel",
      isNew: false
    }
  ])

  const [newAlertSound] = useState(() => {
    if (typeof Audio !== "undefined") {
      const audio = new Audio('/emergency-sound.mp3')
      audio.preload = 'auto'
      return audio
    }
    return null
  })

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
      newAlertSound.play().catch(console.error)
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

  // Simulate receiving SOS alerts (for demo purposes)
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly add a new alert every 30-60 seconds for demo
      if (Math.random() < 0.05) { // 5% chance every second = ~1 alert per 20 seconds
        const alertTypes = [
          {
            type: "SOS Alert",
            priority: "critical",
            description: "Emergency SOS activated by passenger",
            busId: `OD-05-${Math.random().toString(36).substr(2, 2).toUpperCase()}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`
          },
          {
            type: "Medical Emergency", 
            priority: "high",
            description: "Passenger requires medical assistance",
            busId: `OD-05-${Math.random().toString(36).substr(2, 2).toUpperCase()}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`
          },
          {
            type: "Security Alert",
            priority: "high", 
            description: "Suspicious activity reported on bus",
            busId: `OD-05-${Math.random().toString(36).substr(2, 2).toUpperCase()}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`
          }
        ]
        
        const randomAlert = alertTypes[Math.floor(Math.random() * alertTypes.length)]
        const locations = [
          "Near City Mall, Angul",
          "Government College, Angul", 
          "Main Bus Stand, Angul",
          "Station Road, Angul",
          "District Hospital, Angul"
        ]
        
        addEmergencyAlert({
          ...randomAlert,
          route: "Route " + Math.floor(Math.random() * 50 + 1) + String.fromCharCode(65 + Math.floor(Math.random() * 3)),
          location: locations[Math.floor(Math.random() * locations.length)],
          coordinates: { 
            lat: 20.8400 + (Math.random() - 0.5) * 0.01, 
            lng: 85.0900 + (Math.random() - 0.5) * 0.01 
          },
          passengerPhone: `+91-${Math.floor(Math.random() * 90000 + 10000)}-${Math.floor(Math.random() * 90000 + 10000)}`,
          passengerName: ["Rajesh Kumar", "Priya Singh", "Amit Patel", "Sunita Devi", "Ravi Sharma"][Math.floor(Math.random() * 5)]
        })
      }
    }, 1000)

    return () => clearInterval(interval)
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