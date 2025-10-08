"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { useEmergency } from "../../contexts/emergency-context"
import { AlertTriangle, Phone, Clock, CheckCircle, UserPlus, Navigation, Play, Pause, Bus } from "lucide-react"

export function LiveEmergencyPanel() {
  const {
    emergencyAlerts,
    updateAlertStatus,
    resolveAlert,
    assignOfficer,
    activeAlertsCount,
    criticalAlertsCount,
  } = useEmergency()

  const [selectedAlert, setSelectedAlert] = useState(null)
  const [playingAudioId, setPlayingAudioId] = useState(null)
  const [userInteracted, setUserInteracted] = useState(false)
  const audioRef = useRef(null)
  const alertsEndRef = useRef(null)

  useEffect(() => {
    alertsEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [emergencyAlerts.length])

  // Enable audio playback after user interaction
  useEffect(() => {
    const enableAudio = () => setUserInteracted(true)
    document.addEventListener('click', enableAudio, { once: true })
    return () => document.removeEventListener('click', enableAudio)
  }, [])

  const playAudio = async (alertId, audioFileName) => {
    if (playingAudioId === alertId) {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      setPlayingAudioId(null)
      return
    }

    if (!audioFileName) {
      alert("No audio file available for this alert.")
      return
    }

    console.log(`Playing audio: ${audioFileName}`)
    console.log(`User has interacted: ${userInteracted}`)
    
    const audioUrl = `http://localhost:3001/api/emergency/audio/${audioFileName}`
    console.log(`Audio URL: ${audioUrl}`)
    
    try {
      // First check if the audio file exists
      const response = await fetch(audioUrl, { method: 'HEAD' })
      if (!response.ok) {
        alert(`Audio file not found: ${response.status} ${response.statusText}`)
        return
      }
      console.log(`Audio file exists, Content-Type: ${response.headers.get('content-type')}`)
    } catch (fetchError) {
      console.error('Failed to check audio file:', fetchError)
      alert(`Cannot reach audio server: ${fetchError.message}`)
      return
    }
    
    const audio = new Audio(audioUrl)
    
    audio.onloadstart = () => console.log("Audio loading...")
    audio.oncanplay = () => console.log("Audio ready to play")
    audio.onplay = () => {
      console.log("Audio started playing")
      setPlayingAudioId(alertId)
    }
    audio.onended = () => {
      console.log("Audio finished")
      setPlayingAudioId(null)
    }
    audio.onerror = (e) => {
      console.error("Audio error:", e, audio.error)
      setPlayingAudioId(null)
      const errorMsg = audio.error ? 
        `Audio Error ${audio.error.code}: ${audio.error.message || 'Unknown error'}` : 
        'Audio playback failed'
      alert(errorMsg + "\n\nCheck console for details.")
    }
    
    audioRef.current = audio
    
    // Start playback
    try {
      await audio.play()
      console.log("Audio play() succeeded")
    } catch (err) {
      console.error("Play failed:", err)
      if (err.name === 'NotAllowedError') {
        alert("Click anywhere on the page first to enable audio, then try again.")
      } else {
        alert("Audio playback failed: " + err.message)
      }
      setPlayingAudioId(null)
    }
  }

  const handleCallPassenger = (phone) => {
    window.location.href = `tel:${phone}`
  }

  const handleAssignOfficer = (alertId) => {
    const name = prompt("Enter officer name:")
    if (name) assignOfficer(alertId, name)
  }

  const formatTimeAgo = (ts) => {
    const diff = Math.floor((new Date() - new Date(ts)) / 60000)
    if (diff < 1) return "Just now"
    if (diff < 60) return `${diff}m ago`
    const hours = Math.floor(diff / 60)
    return `${hours}h ${diff % 60}m ago`
  }

  return (
    <div className="h-full flex flex-col overflow-x-hidden">
      {/* Header */}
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

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2">
          <Card className="p-2 bg-white border-red-100 text-center">
            <div className="text-xl font-bold text-red-600">{criticalAlertsCount}</div>
            <div className="text-xs text-gray-600">Critical</div>
          </Card>
          <Card className="p-2 bg-white border-orange-100 text-center">
            <div className="text-xl font-bold text-orange-600">{activeAlertsCount}</div>
            <div className="text-xs text-gray-600">Active</div>
          </Card>
        </div>
      </div>

      {/* Alerts List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {emergencyAlerts.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">All Clear</p>
            <p className="text-xs text-gray-500">No active emergencies</p>
          </div>
        ) : (
          emergencyAlerts.map((alert) => {
            const getPriorityBadgeColor = (priority) => {
              switch (priority) {
                case 'critical': return 'bg-red-600 text-white animate-pulse'
                case 'high': return 'bg-orange-500 text-white'
                case 'medium': return 'bg-yellow-500 text-white'
                default: return 'bg-gray-500 text-white'
              }
            }
            
            const getStatusBadgeColor = (status) => {
              switch (status) {
                case 'active': return 'bg-red-100 text-red-800 border-red-200'
                case 'responding': return 'bg-blue-100 text-blue-800 border-blue-200'
                case 'resolved': return 'bg-green-100 text-green-800 border-green-200'
                default: return 'bg-gray-100 text-gray-800 border-gray-200'
              }
            }
            
            return (
            <Card
              key={alert.id}
              className={`p-3 transition-all duration-500 hover:shadow-lg cursor-pointer border-l-4 ${
                selectedAlert?.id === alert.id ? "ring-2 ring-blue-500" : ""
              } ${
                alert.priority === 'critical' ? 'border-l-red-500 bg-red-50' : 
                alert.priority === 'high' ? 'border-l-orange-500 bg-orange-50' : 
                'border-l-gray-300 bg-gray-50'
              } ${alert.isNew ? 'animate-pulse border-l-red-600' : ''}`}
              onClick={() => setSelectedAlert(alert)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs px-2 py-1 flex items-center gap-1 ${getPriorityBadgeColor(alert.priority)}`}>
                    <AlertTriangle className="w-3 h-3" />
                    {alert.type}
                  </Badge>
                  {alert.hasAudio && (
                    <Badge className="bg-purple-100 text-purple-800 text-xs px-1 py-0.5">
                      🎵 Audio
                    </Badge>
                  )}
                </div>
                <Badge className={`text-xs px-2 py-1 border ${getStatusBadgeColor(alert.status)}`}>
                  {alert.status.toUpperCase()}
                </Badge>
              </div>

              <div className="space-y-1 mb-2">
                <div className="text-sm font-medium text-gray-900">{alert.description}</div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="flex items-center gap-1">
                    <Bus className="w-3 h-3" />
                    {alert.busId}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTimeAgo(alert.timestamp)}
                  </span>
                </div>
                <div className="text-xs text-gray-600 truncate">
                  📍 {alert.location}
                </div>
                {alert.passengerName && (
                  <div className="text-xs text-gray-600">
                    👤 {alert.passengerName}
                  </div>
                )}
                {alert.assignedOfficer && (
                  <div className="text-xs text-blue-600 font-medium">
                    🚓 Assigned: {alert.assignedOfficer}
                  </div>
                )}
              </div>

              <div className="flex gap-1 mt-2 flex-wrap">
                <Button size="sm" variant="outline" onClick={() => handleCallPassenger(alert.passengerPhone)}>
                  <Phone className="w-3 h-3 mr-1" /> Call
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    window.open(
                      `https://maps.google.com/maps?q=${alert.coordinates.lat},${alert.coordinates.lng}`,
                      "_blank"
                    )
                  }
                >
                  <Navigation className="w-3 h-3 mr-1" /> Map
                </Button>

                {alert.status === "active" && (
                  <>
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => resolveAlert(alert.id)}
                    >
                      <CheckCircle className="w-3 h-3 mr-1" /> Resolve
                    </Button>
                    {!alert.assignedOfficer && (
                      <Button size="sm" variant="outline" onClick={() => handleAssignOfficer(alert.id)}>
                        <UserPlus className="w-3 h-3 mr-1" /> Assign
                      </Button>
                    )}
                  </>
                )}

                {alert.hasAudio && alert.audioFileName && (
                  <Button size="sm" variant="outline" onClick={() => playAudio(alert.id, alert.audioFileName)}>
                    {playingAudioId === alert.id ? (
                      <>
                        <Pause className="w-3 h-3 mr-1" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 mr-1" /> Play
                      </>
                    )}
                  </Button>
                )}
              </div>

              <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formatTimeAgo(alert.timestamp)}
              </div>
            </Card>
            )
          })
        )}
        <div ref={alertsEndRef} />
      </div>

      {/* Selected Alert Details */}
      {selectedAlert && (
        <div className="border-t border-gray-200 p-3 bg-gray-50">
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Alert Details</h4>
            <div className="text-sm text-gray-600">
              <div><strong>Location:</strong> {selectedAlert.location}</div>
              <div><strong>Coordinates:</strong> {selectedAlert.coordinates.lat}, {selectedAlert.coordinates.lng}</div>
              <div><strong>Time:</strong> {new Date(selectedAlert.timestamp).toLocaleString()}</div>
              {selectedAlert.passengerName && (
                <div><strong>Passenger:</strong> {selectedAlert.passengerName}</div>
              )}
              {selectedAlert.passengerPhone && (
                <div><strong>Phone:</strong> {selectedAlert.passengerPhone}</div>
              )}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                window.open(
                  `https://maps.google.com/maps?q=${selectedAlert.coordinates.lat},${selectedAlert.coordinates.lng}`,
                  "_blank"
                )
              }
            >
              <Navigation className="w-4 h-4 mr-1" /> Open in Google Maps
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
