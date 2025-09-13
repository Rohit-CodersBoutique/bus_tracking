"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { AlertTriangle, Phone, MapPin, Clock, CheckCircle, Eye } from "lucide-react"
import { setupWebSocket } from "../../lib/api"

const emergencyAlerts = [
  {
    id: "EMG001",
    type: "SOS Alert",
    priority: "high",
    status: "active",
    timestamp: "2024-01-15 14:30:25",
    busId: "BUS001",
    route: "Route 15A",
    location: "Near City Mall, Angul",
    coordinates: { lat: 20.8397, lng: 85.0916 },
    passengerPhone: "+91-98765-43210",
    description: "Emergency SOS button activated by passenger",
    responseTime: "2 min",
    assignedOfficer: "Officer Rajesh Kumar",
  },
  {
    id: "EMG002",
    type: "Medical Emergency",
    priority: "high",
    status: "responding",
    timestamp: "2024-01-15 13:45:12",
    busId: "BUS003",
    route: "Route 8C",
    location: "University Gate, Angul",
    coordinates: { lat: 20.8347, lng: 85.0866 },
    passengerPhone: "+91-87654-32109",
    description: "Passenger medical assistance required",
    responseTime: "5 min",
    assignedOfficer: "Dr. Priya Sharma",
  },
  {
    id: "EMG003",
    type: "Vehicle Breakdown",
    priority: "medium",
    status: "resolved",
    timestamp: "2024-01-15 12:20:45",
    busId: "BUS002",
    route: "Route 22B",
    location: "Main Station, Angul",
    coordinates: { lat: 20.8447, lng: 85.0966 },
    description: "Bus mechanical failure reported",
    responseTime: "15 min",
    assignedOfficer: "Mechanic Amit Patel",
  },
]

export function EmergencyAlerts() {
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedPriority, setSelectedPriority] = useState("all")
  const [alerts, setAlerts] = useState(emergencyAlerts)
  const alertsListRef = useRef(null)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true) // Start with auto-scroll enabled to show new alerts
  const [newAlertsCount, setNewAlertsCount] = useState(0)
  const [socketConnected, setSocketConnected] = useState(false)

  // Keep alerts in the order they're added (newest at bottom)
  const sortedAlerts = [...alerts] // No sorting - natural order with newest at bottom

  const filteredAlerts = sortedAlerts.filter((alert) => {
    const statusMatch = selectedStatus === "all" || alert.status === selectedStatus
    const priorityMatch = selectedPriority === "all" || alert.priority === selectedPriority
    return statusMatch && priorityMatch
  })

  // Auto-scroll to bottom when new alerts are added (so newest are visible)
  useEffect(() => {
    if (alertsListRef.current && shouldAutoScroll) {
      alertsListRef.current.scrollTop = alertsListRef.current.scrollHeight // Scroll to bottom to show newest alerts
      setNewAlertsCount(0) // Reset new alerts count when showing new alerts
    }
  }, [filteredAlerts.length, shouldAutoScroll])

  // Initialize scroll position to bottom on component mount
  useEffect(() => {
    if (alertsListRef.current) {
      alertsListRef.current.scrollTop = alertsListRef.current.scrollHeight
    }
  }, [])

  // WebSocket connection for real-time SOS alerts
  useEffect(() => {
    let socket = null
    
    try {
      socket = setupWebSocket({
        onConnect: () => {
          console.log('Emergency Center WebSocket connected')
          setSocketConnected(true)
        },
        onDisconnect: () => {
          console.log('Emergency Center WebSocket disconnected')
          setSocketConnected(false)
        },
        onEmergency: (alertData) => {
          console.log('Received real-time emergency alert:', alertData)
          
          // Transform the incoming SOS alert to our format
          const formattedAlert = {
            id: alertData.id || `EMG${Date.now()}`,
            type: alertData.type || "SOS Alert",
            priority: alertData.priority || "high",
            status: "active",
            timestamp: new Date(alertData.timestamp || Date.now()).toISOString().replace('T', ' ').slice(0, 19),
            busId: alertData.busId || "Unknown",
            route: alertData.route || "Unknown Route",
            location: alertData.location || "Location unavailable",
            coordinates: alertData.coordinates || { lat: 0, lng: 0 },
            passengerPhone: alertData.passengerPhone || alertData.userPhone || "Not provided",
            passengerName: alertData.passengerName || "Unknown Passenger",
            description: alertData.description || alertData.message || "Emergency assistance required",
            responseTime: "Pending",
            assignedOfficer: "Auto-assigning...",
            ticketId: alertData.ticketId || null,
            userId: alertData.userId || null
          }
          
          // Add to alerts list
          setAlerts(prevAlerts => [...prevAlerts, formattedAlert])
          
          // If not auto-scrolling, increment new alerts count
          if (!shouldAutoScroll) {
            setNewAlertsCount(prev => prev + 1)
          }

          // Show browser notification for all real SOS alerts
          if ('Notification' in window) {
            if (Notification.permission === 'granted') {
              new Notification(`🚨 REAL SOS ALERT: ${formattedAlert.type}`, {
                body: `Passenger: ${formattedAlert.passengerName}\nBus: ${formattedAlert.busId}\nLocation: ${formattedAlert.location}`,
                icon: '/favicon.ico',
                tag: formattedAlert.id,
                requireInteraction: true
              })
            } else if (Notification.permission === 'default') {
              Notification.requestPermission()
            }
          }

          // Play urgent notification sound for real SOS
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmUdBSuBzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wum8fBSl+y/HZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGke=')
            audio.play().catch(() => {}) // Ignore if audio fails
          } catch (e) {
            // Ignore audio errors
          }
        },
        onError: (error) => {
          console.error('Emergency Center WebSocket error:', error)
        }
      })
    } catch (error) {
      console.error('Failed to setup WebSocket for Emergency Center:', error)
    }

    return () => {
      if (socket) {
        socket.disconnect()
      }
    }
  }, [shouldAutoScroll])

  // Simulate real-time alert updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate a new emergency alert every 15 seconds for testing
      if (Math.random() < 0.3) { // 30% chance every 15 seconds for more frequent testing
        const newAlert = {
          id: `EMG${String(Date.now()).slice(-3)}`,
          type: ["SOS Alert", "Medical Emergency", "Safety Concern", "Vehicle Issue"][Math.floor(Math.random() * 4)],
          priority: ["high", "medium", "low"][Math.floor(Math.random() * 3)],
          status: "active",
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
          busId: `BUS${String(Math.floor(Math.random() * 999)).padStart(3, '0')}`,
          route: `Route ${Math.floor(Math.random() * 50)}${['A', 'B', 'C'][Math.floor(Math.random() * 3)]}`,
          location: ["Near City Mall, Angul", "University Gate, Angul", "Main Station, Angul", "Bus Terminal, Angul"][Math.floor(Math.random() * 4)],
          coordinates: { 
            lat: 20.8397 + (Math.random() - 0.5) * 0.1, 
            lng: 85.0916 + (Math.random() - 0.5) * 0.1 
          },
          passengerPhone: `+91-${Math.floor(Math.random() * 90000) + 10000}-${Math.floor(Math.random() * 90000) + 10000}`,
          description: "Emergency situation requiring immediate attention",
          responseTime: "Pending",
          assignedOfficer: ["Officer Kumar", "Dr. Sharma", "Inspector Patel"][Math.floor(Math.random() * 3)],
        }
        
        setAlerts(prevAlerts => [...prevAlerts, newAlert]) // Add to end of array so it appears at bottom
        
        // If not auto-scrolling, increment new alerts count
        if (!shouldAutoScroll) {
          setNewAlertsCount(prev => prev + 1)
        }

        // Show browser notification for high priority alerts
        if (newAlert.priority === 'high' && 'Notification' in window) {
          if (Notification.permission === 'granted') {
            new Notification(`🚨 New ${newAlert.type}`, {
              body: `Location: ${newAlert.location}\nBus: ${newAlert.busId}`,
              icon: '/favicon.ico',
              tag: newAlert.id,
            })
          } else if (Notification.permission === 'default') {
            Notification.requestPermission()
          }
        }

        // Play notification sound for critical alerts
        if (newAlert.priority === 'high') {
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmUdBSuBzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wum8fBSl+y/HZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLjkT4IFmO48+eaRAoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls14xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGkeBSuAzvLZiTYIG2W59eOWOwkXZLbq6qVUFAxGnt+wunAfBSh9yvLhkT4IFmO48+eZRQoSW7Ls54xPEgpEmnuxuGke=')
            audio.play().catch(() => {}) // Ignore if audio fails
          } catch (e) {
            // Ignore audio errors
          }
        }
      }
    }, 15000) // Check every 15 seconds for testing

    return () => clearInterval(interval)
  }, [shouldAutoScroll])

  const handleResolveAlert = (alertId) => {
    // Update the alert status to resolved
    setAlerts(prevAlerts => 
      prevAlerts.map(alert => 
        alert.id === alertId 
          ? { ...alert, status: 'resolved' }
          : alert
      )
    )
    console.log("Resolving alert:", alertId)
  }

  const handleScrollBehavior = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target
    // If user scrolls away from bottom, disable auto-scroll to bottom
    const isAtBottom = scrollTop + clientHeight >= scrollHeight - 5
    setShouldAutoScroll(isAtBottom)
  }

  const handleCallPassenger = (phone) => {
    if (typeof window !== "undefined") {
      window.location.href = `tel:${phone}`
    }
  }

  const handleViewLocation = (coordinates) => {
    const url = `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}`
    window.open(url, "_blank")
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-destructive text-destructive-foreground"
      case "medium":
        return "bg-chart-4 text-white"
      case "low":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-destructive text-destructive-foreground animate-pulse"
      case "responding":
        return "bg-chart-4 text-white"
      case "resolved":
        return "bg-primary text-primary-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      {/* Live Status Indicator */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Emergency Center</h2>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${socketConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-sm text-muted-foreground">
            {socketConnected ? 'LIVE Monitoring' : 'Connecting...'}
          </span>
        </div>
      </div>

      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold text-destructive">
                  {emergencyAlerts.filter((a) => a.status === "active").length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive/60" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Responding</p>
                <p className="text-2xl font-bold text-chart-4">
                  {emergencyAlerts.filter((a) => a.status === "responding").length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-chart-4/60" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved Today</p>
                <p className="text-2xl font-bold text-primary">
                  {emergencyAlerts.filter((a) => a.status === "resolved").length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-primary/60" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold text-secondary">4.2 min</p>
              </div>
              <Clock className="w-8 h-8 text-secondary/60" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="responding">Responding</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Priority:</span>
              <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Alerts List */}
      <div className="relative">
        {!shouldAutoScroll && newAlertsCount > 0 && (
          <div className="absolute bottom-4 right-4 z-10">
            <Button
              size="sm"
              onClick={() => {
                setShouldAutoScroll(true)
                setNewAlertsCount(0)
                if (alertsListRef.current) {
                  alertsListRef.current.scrollTop = alertsListRef.current.scrollHeight // Scroll to bottom to see new alerts
                }
              }}
              className="rounded-full shadow-lg animate-bounce bg-red-500 hover:bg-red-600"
            >
              <span className="text-xs text-white">
                ↓ {newAlertsCount} New Alert{newAlertsCount > 1 ? 's' : ''}
              </span>
            </Button>
          </div>
        )}
        
        <div 
          ref={alertsListRef}
          onScroll={handleScrollBehavior}
          className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 scroll-smooth"
        >
          {filteredAlerts.map((alert) => (
          <Card key={alert.id} className="border-l-4 border-l-destructive">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                  <div>
                    <h3 className="font-semibold">{alert.type}</h3>
                    <p className="text-sm text-muted-foreground">Alert ID: {alert.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getPriorityColor(alert.priority)}>{alert.priority}</Badge>
                  <Badge className={getStatusColor(alert.status)}>{alert.status}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-3 h-3" />
                    <span>{alert.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-3 h-3" />
                    <span>{alert.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Bus:</span>
                    <span className="font-mono">{alert.busId}</span>
                    <span>({alert.route})</span>
                  </div>
                  {alert.ticketId && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">Ticket:</span>
                      <span className="font-mono text-blue-600">{alert.ticketId}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-3 h-3" />
                    <span>{alert.passengerPhone}</span>
                  </div>
                  {alert.passengerName && alert.passengerName !== "Unknown Passenger" && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">Passenger:</span>
                      <span className="text-blue-600">{alert.passengerName}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Response Time:</span>
                    <span>{alert.responseTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Assigned:</span>
                    <span>{alert.assignedOfficer}</span>
                  </div>
                  {alert.userId && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">User ID:</span>
                      <span className="font-mono text-gray-500 text-xs">{alert.userId}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm bg-muted/30 p-3 rounded-lg">{alert.description}</p>
              </div>

              <div className="flex items-center gap-2">
                {alert.status === "active" && (
                  <Button size="sm" onClick={() => handleResolveAlert(alert.id)}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark Resolved
                  </Button>
                )}

                <Button variant="outline" size="sm" onClick={() => handleCallPassenger(alert.passengerPhone)}>
                  <Phone className="w-4 h-4 mr-2" />
                  Call Passenger
                </Button>

                <Button variant="outline" size="sm" onClick={() => handleViewLocation(alert.coordinates)}>
                  <MapPin className="w-4 h-4 mr-2" />
                  View Location
                </Button>

                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      </div>

      {filteredAlerts.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Emergency Alerts</h3>
            <p className="text-sm text-muted-foreground">
              No emergency alerts match your current filters. All systems are running smoothly.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
