"use client"

import { useState, useEffect } from "react"
import { RouteAPI } from "../lib/api"

export function useRoutes() {
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRoutes = async () => {
    try {
      setLoading(true)
      const response = await RouteAPI.getAll()
      const processedRoutes = processRouteData(response.data.routes || response.data || [])
      setRoutes(processedRoutes)
      setError(null)
    } catch (err) {
      console.error("Error fetching routes:", err)
      setError("Failed to fetch routes")
      // Fallback to mock data
      setRoutes(getMockRouteData())
    } finally {
      setLoading(false)
    }
  }

  const getRoute = async (routeId) => {
    try {
      const response = await RouteAPI.getRoute(routeId)
      return response.data.route
    } catch (err) {
      console.error("Error fetching route:", err)
      return routes.find(route => route.id === routeId)
    }
  }

  const getNearbyStops = async (lat, lng) => {
    try {
      const response = await RouteAPI.getNearbyStops(lat, lng)
      return response.data.stops || []
    } catch (err) {
      console.error("Error fetching nearby stops:", err)
      return []
    }
  }

  useEffect(() => {
    fetchRoutes()
  }, [])

  return {
    routes,
    loading,
    error,
    getRoute,
    getNearbyStops,
    refreshRoutes: fetchRoutes
  }
}

function processRouteData(routes) {
  return routes.map(route => ({
    id: route.code || route._id,
    name: route.name,
    stops: generateMockStops(route.name), // Generate mock stops based on route name
    duration: `${Math.floor(Math.random() * 30) + 15} min`, // Mock duration 15-45 min
    frequency: `Every ${Math.floor(Math.random() * 15) + 5} min`, // Mock frequency 5-20 min
    fare: Math.floor(Math.random() * 20) + 15, // Mock fare 15-35
    activeBuses: Math.floor(Math.random() * 6) + 1, // Mock active buses 1-6
    color: route.color || "#3B82F6",
    _id: route._id,
    city: route.city,
    active: route.active
  }));
}

function generateMockStops(routeName) {
  // Generate realistic stops based on route name
  if (routeName.includes("NTPC")) {
    return ["Angul Station", "District Collector Office", "Bus Stand", "Market Complex", "NTPC Gate"];
  } else if (routeName.includes("Talcher")) {
    return ["Angul", "Kaniha", "Colliery", "Talcher Bus Stand"];
  } else {
    return ["Start Point", "Junction", "Market", "End Point"];
  }
}

function getMockRouteData() {
  return [
    {
      id: "R1",
      name: "City Center - Airport",
      stops: ["City Center", "Mall Road", "University", "Tech Park", "Airport"],
      duration: "45 min",
      frequency: "Every 15 min",
      fare: 25,
      activeBuses: 4,
      color: "#3B82F6"
    },
    {
      id: "R2",
      name: "Railway Station - IT Hub",
      stops: ["Railway Station", "Bus Stand", "Hospital", "IT Hub"],
      duration: "30 min",
      frequency: "Every 10 min",
      fare: 20,
      activeBuses: 6,
      color: "#10B981"
    },
    {
      id: "R3",
      name: "Old City - New Town",
      stops: ["Old City", "Market Square", "Stadium", "New Town"],
      duration: "35 min",
      frequency: "Every 20 min",
      fare: 18,
      activeBuses: 3,
      color: "#F59E0B"
    },
  ]
}