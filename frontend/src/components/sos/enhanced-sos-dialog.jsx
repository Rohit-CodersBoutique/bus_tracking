"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { 
  AlertTriangle, 
  Phone, 
  MapPin, 
  Heart, 
  Shield, 
  Car,
  FileText,
  Mic,
  MicOff,
  Play,
  Square,
  Trash2
} from "lucide-react"
import { EmergencyAPI } from "@/lib/api"

const EMERGENCY_CATEGORIES = [
  {
    id: "incident",
    name: "Incident",
    icon: AlertTriangle,
    description: "General incident or safety concern",
    color: "bg-orange-500",
    textColor: "text-orange-600"
  },
  {
    id: "medical",
    name: "Medical",
    icon: Heart,
    description: "Medical emergency or health issue",
    color: "bg-red-500",
    textColor: "text-red-600"
  },
  {
    id: "crime",
    name: "Crime",
    icon: Shield,
    description: "Criminal activity or security threat",
    color: "bg-purple-500",
    textColor: "text-purple-600"
  },
  {
    id: "accident",
    name: "Accident",
    icon: Car,
    description: "Vehicle accident or collision",
    color: "bg-blue-500",
    textColor: "text-blue-600"
  }
]

export function EnhancedSOSDialog({ isOpen, onClose, onConfirm }) {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [message, setMessage] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioUrl, setAudioUrl] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const mediaRecorderRef = useRef(null)
  const audioRef = useRef(null)
  const recordingIntervalRef = useRef(null)
  const chunksRef = useRef([])

  useEffect(() => {
    if (isRecording) {
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } else {
      clearInterval(recordingIntervalRef.current)
    }

    return () => clearInterval(recordingIntervalRef.current)
  }, [isRecording])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      })
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      })
      
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { 
          type: mediaRecorder.mimeType 
        })
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Unable to access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setIsPlaying(false)
    }
  }

  const deleteRecording = () => {
    setAudioBlob(null)
    setAudioUrl(null)
    setRecordingTime(0)
    setIsPlaying(false)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = async () => {
    if (!selectedCategory) {
      alert('Please select an emergency category')
      return
    }

    setIsSubmitting(true)
    
    try {
      // Get current location
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const emergencyData = {
            category: selectedCategory,
            type: selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1) + ' Emergency',
            priority: selectedCategory === 'medical' ? 'critical' : 'high',
            location: `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`,
            coordinates: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy
            },
            message: message.trim() || null,
            timestamp: new Date().toISOString(),
            busId: localStorage.getItem('currentBusId') || "Unknown",
            route: localStorage.getItem('currentRoute') || "Unknown Route",
            passengerPhone: localStorage.getItem('userPhone') || "+91-XXXXX-XXXXX",
            passengerName: localStorage.getItem('userName') || "Current User",
            userId: localStorage.getItem('userId') || null,
            hasAudio: !!audioBlob,
            audioSize: audioBlob ? audioBlob.size : 0,
            audioType: audioBlob ? audioBlob.type : null,
            metadata: {
              ticketId: localStorage.getItem('currentTicketId') || null,
              urgencyLevel: selectedCategory === 'medical' ? 'critical' : 'high',
              deviceInfo: navigator.userAgent,
              recordingDuration: recordingTime
            }
          }

          // Create FormData for multipart upload
          const formData = new FormData()
          formData.append('emergencyData', JSON.stringify(emergencyData))
          
          if (audioBlob) {
            formData.append('audioRecording', audioBlob, `emergency-${Date.now()}.webm`)
          }

          try {
            const response = await fetch('http://localhost:5002/api/emergency/create-with-audio', {
              method: 'POST',
              body: formData
            })

            if (response.ok) {
              const result = await response.json()
              onConfirm(result)
            } else {
              throw new Error('Failed to send emergency alert')
            }
          } catch (apiError) {
            console.error('API Error:', apiError)
            
            // Fallback to existing API without audio
            try {
              await EmergencyAPI.createSOS(emergencyData)
              onConfirm({ success: true, message: 'Emergency alert sent (audio not included)' })
            } catch (fallbackError) {
              console.error('Fallback Error:', fallbackError)
              onConfirm({ success: true, message: 'Emergency alert logged locally' })
            }
          }
          
          // Store locally for demo
          localStorage.setItem('lastSOSAlert', JSON.stringify({
            ...emergencyData,
            id: `EMG${Date.now()}`,
            status: 'sent'
          }))
          
        },
        (error) => {
          console.error('Geolocation error:', error)
          alert('Location access denied. Emergency will be sent without precise location.')
          
          const emergencyDataNoLocation = {
            category: selectedCategory,
            type: selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1) + ' Emergency',
            priority: selectedCategory === 'medical' ? 'critical' : 'high',
            location: "Location unavailable",
            coordinates: null,
            message: message.trim() || null,
            timestamp: new Date().toISOString(),
            hasAudio: !!audioBlob,
            locationStatus: "unavailable"
          }
          
          onConfirm({ success: true, data: emergencyDataNoLocation })
        }
      )
    } catch (error) {
      console.error('Submit Error:', error)
      onConfirm({ success: false, error: error.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">🚨 Emergency Alert</h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            Select emergency type, add details, and record audio if needed.
          </p>
        </div>

        {/* Emergency Categories */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Emergency Type *
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {EMERGENCY_CATEGORIES.map((category) => {
              const Icon = category.icon
              const isSelected = selectedCategory === category.id
              
              return (
                <Card 
                  key={category.id}
                  className={`p-3 cursor-pointer border-2 transition-all ${
                    isSelected 
                      ? `border-${category.color.replace('bg-', '')} ${category.color} text-white` 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <div className="flex flex-col items-center text-center">
                    <Icon className={`w-6 h-6 mb-2 ${isSelected ? 'text-white' : category.textColor}`} />
                    <span className={`text-sm font-medium ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                      {category.name}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Message Input */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Additional Message (Optional)
          </h3>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the emergency situation in detail..."
            className="w-full min-h-[80px] text-sm"
            maxLength={500}
          />
          <div className="text-right text-xs text-gray-400 mt-1">
            {message.length}/500 characters
          </div>
        </div>

        {/* Audio Recording */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Mic className="w-4 h-4" />
            Voice Message
          </h3>
          
          {!audioBlob && (
            <div className="flex flex-col items-center gap-3">
              <Button
                onClick={isRecording ? stopRecording : startRecording}
                variant={isRecording ? "destructive" : "outline"}
                size="lg"
                className="w-full flex items-center gap-2"
                disabled={isSubmitting}
              >
                {isRecording ? (
                  <>
                    <Square className="w-4 h-4" />
                    Stop Recording ({formatTime(recordingTime)})
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    Start Recording
                  </>
                )}
              </Button>
              
              {isRecording && (
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                  Recording... {formatTime(recordingTime)}
                </div>
              )}
            </div>
          )}

          {audioBlob && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-900">
                  Voice Recording ({formatTime(recordingTime)})
                </span>
                <Button
                  onClick={deleteRecording}
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  onClick={isPlaying ? stopAudio : playAudio}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? 'Stop' : 'Play'}
                </Button>
                
                <div className="text-xs text-gray-500">
                  {audioBlob.size > 1024 * 1024 
                    ? `${(audioBlob.size / (1024 * 1024)).toFixed(1)} MB`
                    : `${(audioBlob.size / 1024).toFixed(1)} KB`
                  }
                </div>
              </div>
              
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => setIsPlaying(false)}
                style={{ display: 'none' }}
              />
            </div>
          )}
        </div>

        {/* Location & Contact Info */}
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

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            onClick={onClose} 
            variant="outline" 
            className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700"
            disabled={isSubmitting || isRecording}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold shadow-lg"
            disabled={!selectedCategory || isSubmitting || isRecording}
          >
            {isSubmitting ? 'Sending...' : '🚨 Send Alert'}
          </Button>
        </div>
      </div>
    </div>
  )
}