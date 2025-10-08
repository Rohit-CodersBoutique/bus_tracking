"use client"

import { useState, useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { AlertTriangle, Phone, MapPin, Clock, CheckCircle, Eye } from "lucide-react"

const initialAlerts = [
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
]

// Dynamic map component to avoid SSR issues
const EmergencyMap = dynamic(
  () => import('react-leaflet').then(mod => {
    if (typeof window !== 'undefined') {
      // Only load and configure leaflet on client side
      const L = require('leaflet')
      require('leaflet/dist/leaflet.css')
      
      // Fix default marker icon issue in Leaflet
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      })
    }
    
    return ({ alerts }) => {
      const { MapContainer, TileLayer, Marker, Popup } = mod
      return (
        <MapContainer center={[20.2961, 85.8245]} zoom={10} style={{ height: "300px", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {alerts.map(alert => (
            <Marker key={alert.id} position={[alert.lat || 20.2961, alert.lng || 85.8245]}>
              <Popup>
                <div>
                  <strong>{alert.type}</strong><br/>
                  Bus: {alert.busId}<br/>
                  Location: {alert.location}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )
    }
  }),
  { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center">Loading map...</div> }
)

export function EmergencyAlertsLeaflet() {
  const [alerts, setAlerts] = useState(initialAlerts)
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedPriority, setSelectedPriority] = useState("all")
  const alertsListRef = useRef(null)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true)
  const [newAlertsCount, setNewAlertsCount] = useState(0)

  const filteredAlerts = alerts.filter(alert => 
    (selectedStatus === "all" || alert.status === selectedStatus) &&
    (selectedPriority === "all" || alert.priority === selectedPriority)
  )

  useEffect(() => {
    if (alertsListRef.current && shouldAutoScroll) {
      alertsListRef.current.scrollTop = alertsListRef.current.scrollHeight
      setNewAlertsCount(0)
    }
  }, [filteredAlerts.length, shouldAutoScroll])

  const handleResolveAlert = (id) => {
    setAlerts(prev => prev.map(alert => alert.id === id ? { ...alert, status: "resolved" } : alert))
  }

  const handleCallPassenger = (phone) => window.location.href = `tel:${phone}`

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "bg-red-600 text-white"
      case "medium": return "bg-yellow-400 text-black"
      case "low": return "bg-gray-300 text-black"
      default: return "bg-gray-200 text-black"
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "active": return "bg-red-500 text-white animate-pulse"
      case "responding": return "bg-blue-500 text-white"
      case "resolved": return "bg-green-500 text-white"
      default: return "bg-gray-300 text-black"
    }
  }

  const handleScrollBehavior = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target
    setShouldAutoScroll(scrollTop + clientHeight >= scrollHeight - 5)
  }

  return (
    <div className="space-y-6 p-2 md:p-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="responding">Responding</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <Select value={selectedPriority} onValueChange={setSelectedPriority}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Alerts List */}
      <div className="relative max-h-[70vh] overflow-y-auto pr-2" ref={alertsListRef} onScroll={handleScrollBehavior}>
        {!shouldAutoScroll && newAlertsCount > 0 && (
          <Button
            className="absolute bottom-4 right-4 bg-red-600 text-white animate-bounce"
            size="sm"
            onClick={() => setShouldAutoScroll(true)}
          >
            ↓ {newAlertsCount} New Alert{newAlertsCount>1?'s':''}
          </Button>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAlerts.length === 0 && <div className="text-center col-span-full text-gray-500">No Alerts Found</div>}

          {filteredAlerts.map(alert => (
            <Card key={alert.id} className={`border-l-4 ${alert.priority==='high' && alert.status==='active'?'border-red-600 shadow-lg animate-pulse':'border-l-destructive'}`}>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-600"/>
                    <h3 className="font-semibold">{alert.type}</h3>
                  </div>
                  <div className="flex gap-1">
                    <Badge className={getPriorityColor(alert.priority)}>{alert.priority}</Badge>
                    <Badge className={getStatusColor(alert.status)}>{alert.status}</Badge>
                  </div>
                </div>

                <div className="text-sm text-gray-700 space-y-1">
                  <div><Clock className="inline w-3 h-3 mr-1"/> {alert.timestamp}</div>
                  <div><MapPin className="inline w-3 h-3 mr-1"/> {alert.location}</div>
                  <div><span className="font-medium">Bus:</span> {alert.busId} ({alert.route})</div>
                  <div><span className="font-medium">Response:</span> {alert.responseTime}</div>
                  <div><span className="font-medium">Officer:</span> {alert.assignedOfficer}</div>
                  <div className="p-2 bg-gray-100 rounded">{alert.description}</div>
                </div>

                {/* Leaflet Map Preview */}
                <EmergencyMap alerts={[alert]} />

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {alert.status === 'active' && <Button size="sm" onClick={()=>handleResolveAlert(alert.id)}><CheckCircle className="w-4 h-4 mr-1"/>Resolve</Button>}
                  <Button size="sm" variant="outline" onClick={()=>handleCallPassenger(alert.passengerPhone)}><Phone className="w-4 h-4 mr-1"/>Call</Button>
                  <Button size="sm" variant="outline" onClick={()=>window.open(`https://www.google.com/maps?q=${alert.coordinates.lat},${alert.coordinates.lng}`)}><MapPin className="w-4 h-4 mr-1"/>View Map</Button>
                  <Button size="sm" variant="outline"><Eye className="w-4 h-4 mr-1"/>Details</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

// Export alias for convenience
export const EmergencyAlerts = EmergencyAlertsLeaflet
