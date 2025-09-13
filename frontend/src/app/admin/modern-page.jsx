"use client"

import { useState, useEffect } from "react"
import { AdminHeader } from "../../components/admin/admin-header"
import { ModernFleetOverview } from "../../components/admin/modern-fleet-overview"
import { ModernLiveMap } from "../../components/admin/modern-live-map"
import { ModernReportsSection } from "../../components/admin/modern-reports-section"
import { LiveEmergencyPanel } from "../../components/admin/live-emergency-panel"
import { EmergencyContextProvider } from "../../contexts/emergency-context"
import { Card } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Badge } from "../../components/ui/badge"
import { 
  Bus, 
  Map, 
  BarChart3, 
  Users, 
  TrendingUp,
  AlertTriangle,
  Clock,
  Navigation,
  Shield,
  Activity
} from "lucide-react"

export default function AdminPage() {
  const [activeView, setActiveView] = useState("overview")
  const [emergencyCount, setEmergencyCount] = useState(3)

  return (
    <EmergencyContextProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden">
        {/* Modern Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                  <Bus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Bus Mitra Admin</h1>
                  <p className="text-sm text-gray-600">Transport Authority Dashboard</p>
                </div>
                <Badge className="bg-green-100 text-green-800 font-medium">
                  Angul Municipal Corporation
                </Badge>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-green-700">System Online</span>
                </div>
                
                <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">
                    {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <Button variant="outline" size="sm" className="gap-2">
                  <Shield className="w-4 h-4" />
                  Settings
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Layout - Split View */}
        <div className="flex h-[calc(100vh-80px)] overflow-hidden">
          {/* Left Content Area - Takes up remaining space */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Navigation Tabs */}
            <div className="bg-white border-b border-gray-200 px-6 flex-shrink-0">
              <div className="flex items-center gap-1 py-4">
                <Button
                  variant={activeView === "overview" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveView("overview")}
                  className="gap-2"
                >
                  <Bus className="w-4 h-4" />
                  Fleet Overview
                </Button>
                <Button
                  variant={activeView === "map" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveView("map")}
                  className="gap-2"
                >
                  <Map className="w-4 h-4" />
                  Live Map
                </Button>
                <Button
                  variant={activeView === "reports" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveView("reports")}
                  className="gap-2"
                >
                  <BarChart3 className="w-4 h-4" />
                  Reports & Analytics
                </Button>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-6 overflow-y-auto bg-gray-50 min-h-0">
              {activeView === "overview" && <ModernFleetOverview />}
              {activeView === "map" && <ModernLiveMap />}
              {activeView === "reports" && <ModernReportsSection />}
            </div>
          </div>

          {/* Right Emergency Panel - Fixed Width with proper scrolling */}
          <div className="w-96 bg-white border-l border-gray-200 shadow-lg flex flex-col overflow-hidden">
            <LiveEmergencyPanel />
          </div>
        </div>
      </div>
    </EmergencyContextProvider>
  )
}