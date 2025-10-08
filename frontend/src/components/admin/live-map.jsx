// LiveMap.jsx
"use client"

import { useState, useEffect } from "react"
import { MapContainer, TileLayer, Marker, CircleMarker, Popup } from "react-leaflet"
import "leaflet/dist/leaflet.css"

// example buses
const buses = [
  { id: "Bus-1", route: "15A", lat: 28.6139, lng: 77.209, passengers: 35 },
  { id: "Bus-2", route: "22B", lat: 28.6167, lng: 77.208, passengers: 20 },
]

// map layers
const mapLayers = [
  { id: "buses", name: "Live Buses", active: true, color: "blue" },
  { id: "alerts", name: "Emergency Alerts", active: true, color: "red" },
]

export function LiveMap() {
  const [currentLocation, setCurrentLocation] = useState(null)
  const [layers, setLayers] = useState(mapLayers)
  const [selectedRoute, setSelectedRoute] = useState("all")

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCurrentLocation([pos.coords.latitude, pos.coords.longitude])
      })
    }
  }, [])

  const toggleLayer = (id) => setLayers((prev) => prev.map(l => l.id === id ? {...l, active: !l.active} : l))

  return (
    <div className="flex flex-col space-y-4 h-full">
      {/* Controls */}
      <div className="flex gap-2 flex-wrap">
        {layers.map(l => (
          <button key={l.id} className={`px-2 py-1 text-xs rounded ${l.active ? "bg-blue-500 text-white" : "bg-gray-100"}`} onClick={() => toggleLayer(l.id)}>
            {l.name}
          </button>
        ))}
      </div>

      {/* Map */}
      <div className="flex-1">
        <MapContainer center={currentLocation || [28.6139, 77.209]} zoom={13} className="w-full h-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {/* Current location */}
          {currentLocation && <Marker position={currentLocation}>
            <Popup>Your Location</Popup>
          </Marker>}

          {/* Bus markers */}
          {layers.find(l => l.id === "buses") && buses
            .filter(bus => selectedRoute === "all" || bus.route === selectedRoute)
            .map(bus => (
              <Marker key={bus.id} position={[bus.lat, bus.lng]}>
                <Popup>
                  <strong>{bus.id}</strong><br />Route: {bus.route}<br />Passengers: {bus.passengers}
                </Popup>
              </Marker>
            ))}
        </MapContainer>
      </div>
    </div>
  )
}
