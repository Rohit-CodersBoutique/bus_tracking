"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { useEmergency } from "../../contexts/emergency-context"
import { 
  AlertTriangle, 
  Phone, 
  MapPin, 
  Clock, 
  User,
  CheckCircle,
  UserPlus,
  Navigation,
  Heart,
  Shield,
  Zap,
  Eye,
  MessageSquare,
  Car,
  Play,
  Pause,
  Volume2,
  FileText,
  Mic
} from "lucide-react"

export function LiveEmergencyPanel() {
  const { 
    emergencyAlerts, 
    updateAlertStatus, 
    resolveAlert, 
    assignOfficer,
    activeAlertsCount,
    criticalAlertsCount 
  } = useEmergency()
  
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [playingAudioId, setPlayingAudioId] = useState(null)
  const alertsEndRef = useRef(null)
  const audioRef = useRef(null)

  // Auto-scroll to bottom when new alerts arrive
  useEffect(() => {
    alertsEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [emergencyAlerts.length])

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "critical":
        return "bg-red-500 text-white animate-pulse"
      case "high":
        return "bg-orange-500 text-white"
      case "medium":
        return "bg-yellow-500 text-white"
      case "low":
        return "bg-blue-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-red-100 text-red-800 border-red-200"
      case "responding":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "resolved":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getTypeIcon = (type, category) => {
    // Use category if available, fallback to type
    const iconType = category || type
    
    switch (iconType) {
      case "medical":
      case "Medical Emergency":
        return <Heart className="w-4 h-4" />
      case "crime":
      case "Security Alert":
        return <Shield className="w-4 h-4" />
      case "accident":
      case "Vehicle Breakdown":
        return <Car className="w-4 h-4" />
      case "incident":
      case "SOS Alert":
      default:
        return <AlertTriangle className="w-4 h-4" />
    }
  }

  const getCategoryColor = (category, priority = "medium") => {
    switch (category) {
      case "medical":
        return "bg-red-500 text-white animate-pulse"
      case "crime":
        return "bg-purple-500 text-white"
      case "accident":
        return "bg-blue-500 text-white"
      case "incident":
      default:
        return getPriorityColor(priority)
    }
  }

  const getCategoryLabel = (category, type) => {
    switch (category) {
      case "medical":
        return "Medical"
      case "crime":
        return "Crime"
      case "accident":
        return "Accident"
      case "incident":
        return "Incident"
      default:
        // Fallback to type-based labels
        if (type === "SOS Alert") return "SOS"
        if (type === "Medical Emergency") return "Medical"
        if (type === "Security Alert") return "Security"
        return "Alert"
    }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const alertTime = new Date(timestamp)
    const diffMs = now - alertTime
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    return `${diffHours}h ${diffMins % 60}m ago`
  }

  const handleCallPassenger = (phone) => {
    window.location.href = `tel:${phone}`
  }

  const handleViewLocation = (coordinates) => {
    const url = `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}`
    window.open(url, "_blank")
  }

  const handleAssignOfficer = (alertId) => {
    const officerName = prompt("Enter officer name:")
    if (officerName) {
      assignOfficer(alertId, officerName)
    }
  }

  const playAudio = async (alertId, audioFileName) => {
    if (playingAudioId === alertId) {
      // Stop current audio
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      setPlayingAudioId(null)
      return
    }

    try {
      setPlayingAudioId(alertId)
      
      if (audioRef.current) {
        audioRef.current.pause()
      }
      
      // Create new audio element
      const audio = new Audio(`http://localhost:5002/api/emergency/audio/${audioFileName}`)
      audioRef.current = audio
      
      audio.onended = () => {
        setPlayingAudioId(null)
      }
      
      audio.onerror = () => {
        setPlayingAudioId(null)
        alert('Error playing audio recording')
      }
      
      await audio.play()
    } catch (error) {
      console.error('Error playing audio:', error)
      setPlayingAudioId(null)
      alert('Unable to play audio recording')
    }
  }

  const formatDuration = (seconds) => {
    if (!seconds) return "0:00"
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="h-full flex flex-col overflow-x-hidden">
      {/* Emergency Panel Header */}
      <div className="p-3 border-b border-gray-200 bg-gradient-to-r from-red-50 to-orange-50 flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-red-500 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm">Emergency Center</h2>
              <p className="text-xs text-gray-600">Live Monitoring</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-medium text-green-700">LIVE</span>
          </div>
        </div>

        {/* Alert Statistics */}
        <div className="grid grid-cols-2 gap-2">
          <Card className="p-2 bg-white border-red-100">
            <div className="text-center">
              <div className="text-xl font-bold text-red-600">{criticalAlertsCount}</div>
              <div className="text-xs text-gray-600">Critical</div>
            </div>
          </Card>
          <Card className="p-2 bg-white border-orange-100">
            <div className="text-center">
              <div className="text-xl font-bold text-orange-600">{activeAlertsCount}</div>
              <div className="text-xs text-gray-600">Active</div>
            </div>
          </Card>
        </div>
      </div>

      {/* Alerts List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-3 space-y-2">
          {emergencyAlerts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">All Clear</p>
              <p className="text-xs text-gray-500">No active emergencies</p>
            </div>
          ) : (
            emergencyAlerts.map((alert) => (
              <Card 
                key={alert.id} 
                className={`p-3 transition-all duration-500 hover:shadow-lg cursor-pointer ${
                  alert.isNew ? 'ring-2 ring-red-500 bg-red-50 animate-in slide-in-from-bottom-2' : 'bg-white'
                } ${selectedAlert?.id === alert.id ? 'ring-2 ring-blue-500' : ''}`}
                onClick={() => setSelectedAlert(alert)}
              >
                {/* Alert Header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <Badge className={`${getCategoryColor(alert.category, alert.priority)} text-xs px-1 py-0.5`}>
                      {getTypeIcon(alert.type, alert.category)}
                      <span className="ml-1 text-xs font-medium truncate">
                        {getCategoryLabel(alert.category, alert.type)}
                      </span>
                    </Badge>
                    {alert.isNew && (
                      <Badge className="bg-green-500 text-white text-xs animate-pulse px-1 py-0.5">
                        NEW
                      </Badge>
                    )}
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`text-xs px-1 py-0.5 ${getStatusColor(alert.status)}`}
                  >
                    {alert.status.toUpperCase()}
                  </Badge>
                </div>

                {/* Alert Content */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-sm min-w-0">
                    <User className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="font-medium truncate">{alert.passengerName || "Unknown"}</span>
                    <span className="text-gray-500 flex-shrink-0">•</span>
                    <span className="text-gray-600 truncate">{alert.busId}</span>
                  </div>
                  
                  <div className="flex items-center gap-1 text-sm text-gray-600 min-w-0">
                    <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{alert.location}</span>
                  </div>

                  <p className="text-xs text-gray-700 leading-relaxed overflow-hidden">
                    {alert.description?.length > 80 ? 
                     `${alert.description.substring(0, 80)}...` : 
                     (alert.description || "No additional details provided")}
                  </p>

                  {/* Show custom message if available */}
                  {alert.message && (
                    <div className="flex items-start gap-1 text-xs bg-gray-50 p-2 rounded">
                      <FileText className="w-3 h-3 text-gray-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700 leading-relaxed">
                        {alert.message.length > 100 ? 
                         `${alert.message.substring(0, 100)}...` : 
                         alert.message}
                      </span>
                    </div>
                  )}

                  {/* Audio Recording */}
                  {alert.hasAudio && alert.audioFileName && (
                    <div className="flex items-center gap-2 text-xs bg-blue-50 p-2 rounded">
                      <Mic className="w-3 h-3 text-blue-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="text-blue-700 font-medium">Voice Recording</span>
                        {alert.recordingDuration && (
                          <span className="text-blue-600 ml-1">
                            ({formatDuration(alert.recordingDuration)})
                          </span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          playAudio(alert.id, alert.audioFileName)
                        }}
                        className="h-6 px-2 text-xs"
                      >
                        {playingAudioId === alert.id ? (
                          <><Pause className="w-3 h-3 mr-1" />Stop</>
                        ) : (
                          <><Play className="w-3 h-3 mr-1" />Play</>
                        )}
                      </Button>
                    </div>
                  )}

                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{formatTimeAgo(alert.timestamp)}</span>
                    {alert.responseTime && (
                      <>
                        <span className="flex-shrink-0">•</span>
                        <span className="truncate">Response: {alert.responseTime}</span>
                      </>
                    )}
                  </div>

                  {alert.assignedOfficer && (
                    <div className="flex items-center gap-1 text-xs min-w-0">
                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                      <span className="text-blue-700 font-medium truncate">
                        Assigned: {alert.assignedOfficer}
                      </span>
                    </div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="flex gap-1 mt-2 pt-2 border-t border-gray-100">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleCallPassenger(alert.passengerPhone)
                    }}
                    className="flex-1 text-xs px-2 py-1 h-7"
                  >
                    <Phone className="w-3 h-3 mr-1" />
                    Call
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleViewLocation(alert.coordinates)
                    }}
                    className="flex-1 text-xs px-2 py-1 h-7"
                  >
                    <Navigation className="w-3 h-3 mr-1" />
                    Map
                  </Button>

                  {alert.status === "active" && (
                    <Button 
                      size="sm" 
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs px-2 py-1 h-7"
                      onClick={(e) => {
                        e.stopPropagation()
                        resolveAlert(alert.id)
                      }}
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Resolve
                    </Button>
                  )}

                  {alert.status === "active" && !alert.assignedOfficer && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAssignOfficer(alert.id)
                      }}
                      className="flex-1 text-xs px-2 py-1 h-7"
                    >
                      <UserPlus className="w-3 h-3 mr-1" />
                      Assign
                    </Button>
                  )}
                </div>
              </Card>
            ))
          )}
          <div ref={alertsEndRef} />
        </div>
      </div>

      {/* Emergency Controls Footer */}
      <div className="p-3 border-t border-gray-200 bg-gray-50 flex-shrink-0">
        <div className="grid grid-cols-2 gap-2">
          {/* <Button variant="outline" size="sm" className="text-xs h-8">
            <MessageSquare className="w-3 h-3 mr-1" />
            Broadcast
          </Button> */}
          <Button variant="outline" size="sm" className="text-xs h-8">
            <Eye className="w-3 h-3 mr-1" />
            View All
          </Button>
        </div>
      </div>
    </div>
  )
}