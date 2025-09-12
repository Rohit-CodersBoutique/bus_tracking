"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Map, Filter, Layers, RefreshCw, Maximize } from "lucide-react"

const mapLayers = [
  { id: "buses", name: "Live Buses", active: true, color: "primary" },
  { id: "routes", name: "Bus Routes", active: true, color: "secondary" },
  { id: "stops", name: "Bus Stops", active: false, color: "muted" },
  { id: "heatmap", name: "Passenger Density", active: true, color: "chart-4" },
  { id: "alerts", name: "Emergency Alerts", active: true, color: "destructive" },
]

export function LiveMap() {
  const [selectedRoute, setSelectedRoute] = useState("all")
  const [layers, setLayers] = useState(mapLayers)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsRefreshing(false)
  }

  const toggleLayer = (layerId) => {
    setLayers((prev) => prev.map((layer) => (layer.id === layerId ? { ...layer, active: !layer.active } : layer)))
  }

  return (
    <div className="space-y-6">
      {/* Map Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Route Filter:</span>
                <Select value={selectedRoute} onValueChange={setSelectedRoute}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Routes</SelectItem>
                    <SelectItem value="15A">Route 15A</SelectItem>
                    <SelectItem value="22B">Route 22B</SelectItem>
                    <SelectItem value="8C">Route 8C</SelectItem>
                    <SelectItem value="12D">Route 12D</SelectItem>
                    <SelectItem value="5E">Route 5E</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Layers:</span>
                <div className="flex gap-1">
                  {layers.map((layer) => (
                    <Button
                      key={layer.id}
                      variant={layer.active ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleLayer(layer.id)}
                      className="text-xs"
                    >
                      {layer.name}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Maximize className="w-4 h-4" />
                Fullscreen
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Map */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="w-5 h-5" />
            Live Fleet Map
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              38 Active Buses
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Map Placeholder - In real implementation, this would be Google Maps */}
          <div className="w-full h-96 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
            <div className="text-center text-muted-foreground">
              <Map className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Live Fleet Map</p>
              <p className="text-sm">Google Maps with real-time bus tracking</p>
            </div>

            {/* Simulated Map Elements */}
            <div className="absolute top-4 left-4 space-y-2">
              {layers
                .filter((layer) => layer.active)
                .map((layer) => (
                  <div key={layer.id} className="flex items-center gap-2 bg-background/90 px-2 py-1 rounded text-xs">
                    <div className={`w-2 h-2 rounded-full bg-${layer.color}`} />
                    <span>{layer.name}</span>
                  </div>
                ))}
            </div>

            {/* Live Indicator */}
            <div className="absolute top-4 right-4">
              <div className="flex items-center gap-2 bg-background/90 px-3 py-2 rounded-lg">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="text-sm font-medium">Live</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Map Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Buses on Map</p>
                <p className="text-2xl font-bold">38</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-primary">+2 from last hour</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Passenger Density</p>
                <p className="text-2xl font-bold">High</p>
              </div>
              <div className="text-right">
                <Badge className="bg-chart-4 text-white">Peak Hours</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold text-destructive">3</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-destructive">Requires attention</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
