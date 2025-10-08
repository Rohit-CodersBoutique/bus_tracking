"use client"

import { useState, useEffect, useRef } from "react"
import { BusAPI, setupWebSocket, DataUtils } from "../lib/api"

function useBusTracking() {
  const [buses, setBuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const socketRef = useRef(null)

  // Fetch initial bus data
  const fetchBuses = async () => {
    try {
      setLoading(true)
  const response = await BusAPI.getLiveBuses()
  const processedBuses = DataUtils.processBusData(response.data || [])
      setBuses(processedBuses)
      setError(null)
    } catch (err) {
      console.error("Error fetching buses:", err)
      setError("Failed to fetch bus data")
      // Fallback to mock data for demo
      setBuses(getMockBusData())
    } finally {
      setLoading(false)
    }
  }

  // Setup WebSocket for real-time updates
  useEffect(() => {
    fetchBuses()

    // Setup WebSocket connection
    try {
      socketRef.current = setupWebSocket({
        onBusLocationUpdate: (data) => {
          // backend payload: { busId, lat, lon, speed, heading, ts, eta? }
          setBuses((prevBuses) => 
            prevBuses.map((bus) =>
              (bus.id === data.busId || bus.vehicleNo === data.busId)
                ? { 
                    ...bus,
                    position: [data.lat, data.lon],
                    speed: data.speed ?? bus.speed,
                    heading: data.heading ?? bus.heading,
                    lastUpdate: new Date(data.ts || Date.now()).toISOString(),
                    eta: data.eta?.minutes ? `${Math.round(data.eta.minutes)} min` : bus.eta
                  }
                : bus
            )
          )
        },
        onBusStatusChange: (data) => {
          setBuses((prevBuses) =>
            prevBuses.map((bus) =>
              bus.id === data.busId
                ? { ...bus, status: data.status, eta: data.eta }
                : bus
            )
          )
        },
        onConnect: () => {
          console.log("Bus tracking WebSocket connected")
        },
        onDisconnect: () => {
          console.log("Bus tracking WebSocket disconnected")
        }
      })
    } catch (err) {
      console.error("WebSocket setup failed:", err)
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  // Get bus by ID
  const getBusById = (busId) => {
    return buses.find(bus => bus.id === busId)
  }

  // Filter buses by route
  const getBusesByRoute = (routeId) => {
    return buses.filter(bus => bus.routeId === routeId)
  }

  // Refresh bus data manually
  const refreshBuses = () => {
    fetchBuses()
  }

  return {
    buses,
    loading,
    error,
    getBusById,
    getBusesByRoute,
    refreshBuses
  }
}

// Mock data for fallback
function getMockBusData() {
  return [
    {
      id: "BUS001",
      routeId: "R1",
      route: "Route 15A",
      lat: 20.8397,
      lng: 85.0916,
      heading: 45,
      speed: 25,
      occupancy: "Low",
      eta: "5 min",
      status: "on-time",
      nextStop: "City Mall",
      driver: "Rajesh Kumar",
      capacity: 45,
      currentPassengers: 12,
      lastUpdate: new Date().toISOString(),
      stops: [
        { id: "1", name: "Central Station", eta: "Completed", status: "completed" },
        { id: "2", name: "Market Square", eta: "Completed", status: "completed" },
        { id: "3", name: "City Mall", eta: "5 min", status: "current" },
        { id: "4", name: "University Gate", eta: "12 min", status: "upcoming" },
        { id: "5", name: "Hospital Junction", eta: "18 min", status: "upcoming" },
      ],
    },
    {
      id: "BUS002",
      routeId: "R2",
      route: "Route 22B",
      lat: 20.8450,
      lng: 85.0980,
      heading: 180,
      speed: 15,
      occupancy: "Medium",
      eta: "12 min",
      status: "delayed",
      nextStop: "Main Station",
      driver: "Priya Sharma",
      capacity: 50,
      currentPassengers: 32,
      lastUpdate: new Date().toISOString(),
      stops: [
        { id: "6", name: "Tech Park", eta: "Completed", status: "completed" },
        { id: "7", name: "Mall Junction", eta: "Completed", status: "completed" },
        { id: "8", name: "Main Station", eta: "12 min", status: "current" },
        { id: "9", name: "Bus Stand", eta: "18 min", status: "upcoming" },
        { id: "10", name: "Railway Station", eta: "25 min", status: "upcoming" },
      ],
    },
    {
      id: "BUS003",
      routeId: "R3",
      route: "Route 8C",
      lat: 20.8300,
      lng: 85.1000,
      heading: 90,
      speed: 30,
      occupancy: "High",
      eta: "8 min",
      status: "on-time",
      nextStop: "Shopping Plaza",
      driver: "Amit Patel",
      capacity: 40,
      currentPassengers: 38,
      lastUpdate: new Date().toISOString(),
      stops: [
        { id: "11", name: "Old City", eta: "Completed", status: "completed" },
        { id: "12", name: "Market Square", eta: "Completed", status: "completed" },
        { id: "13", name: "Shopping Plaza", eta: "8 min", status: "current" },
        { id: "14", name: "Stadium", eta: "15 min", status: "upcoming" },
        { id: "15", name: "New Town", eta: "22 min", status: "upcoming" },
      ],
    }
  ]
}

export default useBusTracking