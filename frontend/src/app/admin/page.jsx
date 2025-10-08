"use client"

import { useState } from "react"
import { ModernFleetOverview } from "../../components/admin/modern-fleet-overview"
import { ModernLiveMap } from "../../components/admin/modern-live-map"
import { ModernReportsSection } from "../../components/admin/modern-reports-section"
import { EmergencyContextProvider } from "../../contexts/emergency-context"
import { Button } from "../../components/ui/button"
import { Badge } from "../../components/ui/badge"
import {
  Bus,
  Map,
  BarChart3,
  Users,
  Clock,
  Sun,
  Moon,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react"
import PassengerCount from "../../components/admin/PassengerCount"
import DriversSection from "../../components/admin/drivers-section"
import dynamic from 'next/dynamic'

// Dynamically import LiveEmergencyPanel to prevent SSR issues
const LiveEmergencyPanel = dynamic(() => import("../../components/admin/live-emergency-panel").then(mod => ({ default: mod.LiveEmergencyPanel })), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-32 bg-gray-100">
      <div className="text-center">
        <div className="w-6 h-6 animate-spin rounded-full border-2 border-red-500 border-t-transparent mx-auto mb-2"></div>
        <p className="text-sm text-gray-600">Loading Emergency Panel...</p>
      </div>
    </div>
  )
})

export default function AdminPage() {
  const [activeView, setActiveView] = useState("overview")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  return (
    <EmergencyContextProvider>
      <div className={`flex h-screen ${darkMode ? "dark" : ""}`}>
        {/* Sidebar (mobile: drawer, desktop: fixed) */}
        <aside
          className={`fixed md:static inset-y-0 left-0 z-40 transform ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          } transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "w-64" : "w-64 md:w-25"} 
          flex flex-col bg-gradient-to-b from-green-100 via-green-100 to-white 
          dark:from-gray-900 dark:to-gray-800 border-r border-gray-200 dark:border-sidebar-border 
          p-4 shadow-xl`}
        >
          {/* Logo Section */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-md">
                <Bus className="w-7 h-7 text-white" />
              </div>
              {sidebarOpen && (
                <div className="hidden md:block">
                  <h1 className="text-lg font-bold text-foreground">Bus Mitra</h1>
                  <p className="text-xs text-muted-foreground">Admin Dashboard</p>
                </div>
              )}
            </div>

            {/* Desktop collapse toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? (
                <ChevronLeft className="w-5 h-5 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              )}
            </Button>

            {/* Mobile Close Button (❌) */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>

          {/* Navigation */}
          {sidebarOpen && (
            <p className="text-xs font-semibold text-muted-foreground mb-6 uppercase tracking-wide hidden md:block">
              Navigation
            </p>
          )}
          <nav className="flex-1 space-y-5">
            {[
              { name: "overview", icon: Bus, label: "Fleet Overview" },
              { name: "map", icon: Map, label: "Live Map" },
              { name: "reports", icon: BarChart3, label: "Reports & Analytics" },
              { name: "passenger", icon: Users, label: "Passenger Count" },
              { name: "drivers", icon: Users, label: "Drivers" },
            ].map((item) => (
              <Button
                key={item.name}
                variant="ghost"
                onClick={() => {
                  setActiveView(item.name)
                  setSidebarOpen(false) // auto close on mobile
                }}
                className={`w-full justify-start gap-3 p-6 rounded-xl relative transition-all duration-200 hover:scale-[1.05] group ${
                  activeView === item.name
                    ? "bg-gradient-to-r from-green-300 to-green-400 text-white shadow-lg"
                    : "bg-white/70 dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-gray-700"
                }`}
              >
                {activeView === item.name && (
                  <span className="absolute left-0 top-0 h-full w-1 bg-green-500 rounded-r-lg shadow-lg" />
                )}
                <item.icon
                  className={`w-5 h-5 ${
                    activeView === item.name
                      ? "text-black"
                      : "text-muted-foreground group-hover:text-green-600"
                  }`}
                />
                {sidebarOpen && (
                  <span
                    className={`font-semibold ${
                      activeView === item.name ? "text-white" : "text-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                )}
              </Button>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-gray-50 dark:bg-gray-800">
          {/* Header */}
          <header className="bg-green-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mobile sidebar toggle */}
              <Button
                variant="outline"
                size="icon"
                className="md:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {activeView === "overview" && "Fleet Overview"}
                  {activeView === "map" && "Live Map"}
                  {activeView === "reports" && "Reports & Analytics"}
                  {activeView === "passenger" && "Passenger Count"}
                  {activeView === "drivers" && "Drivers"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Bhubaneswar Municipal Corporation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {/* Search */}
              <input
                type="text"
                placeholder="Search..."
                className="hidden sm:block px-3 py-2 text-sm border rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-primary outline-none"
              />

              {/* System Status */}
              <Badge className="hidden sm:flex bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 font-medium">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2" />
                System Online
              </Badge>

              {/* Clock */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <Clock className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                <span className="text-sm font-medium">
                  {new Date().toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {/* Live Alert Notifications */}
              <Button
                variant="outline"
                size="icon"
                className="relative animate-pulse"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center animate-ping">
                  
                </span>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                  3
                </span>
              </Button>

              {/* Dark Mode Toggle */}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>

              {/* Profile Avatar */}
              <div className="hidden sm:flex w-8 h-8 rounded-full bg-primary text-white items-center justify-center font-bold">
                A
              </div>
            </div>
          </header>

          {/* Content Area with Emergency Panel */}
          <div className="flex-1 flex overflow-hidden">
            {/* Main Content */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
              {activeView === "overview" && (
                <div className="space-y-6 relative">
                  {/* Background with bubbles */}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-br from-green-50 via-white to-green-100" />
                  <div className="absolute inset-0 -z-10 opacity-30 bg-[radial-gradient(circle_at_20%_30%,_rgba(34,197,94,0.2),_transparent_40%),radial-gradient(circle_at_80%_70%,_rgba(34,197,94,0.15),_transparent_40%)]" />

                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    <div className="data-card p-6 rounded-xl shadow-sm bg-white/80 backdrop-blur-sm">
                      <h3 className="text-sm text-muted-foreground">Active Buses</h3>
                      <p className="text-2xl font-bold text-primary">42</p>
                    </div>
                    <div className="data-card p-6 rounded-xl shadow-sm bg-white/80 backdrop-blur-sm">
                      <h3 className="text-sm text-muted-foreground">Passengers Today</h3>
                      <p className="text-2xl font-bold text-primary">1,240</p>
                    </div>
                    <div className="data-card p-6 rounded-xl shadow-sm bg-white/80 backdrop-blur-sm">
                      <h3 className="text-sm text-muted-foreground">Drivers</h3>
                      <p className="text-2xl font-bold text-primary">68</p>
                    </div>
                    <div className="data-card p-6 rounded-xl shadow-sm bg-white/80 backdrop-blur-sm">
                      <h3 className="text-sm text-muted-foreground">Active Alerts</h3>
                      <p className="text-2xl font-bold text-red-500">3</p>
                    </div>
                  </div>
                  <ModernFleetOverview />
                </div>
              )}
              {activeView === "map" && <ModernLiveMap />}
              {activeView === "reports" && <ModernReportsSection />}
              {activeView === "passenger" && <PassengerCount />}
              {activeView === "drivers" && <DriversSection />}
            </div>

            {/* Emergency Panel - Always Visible on Desktop */}
            <div className="hidden lg:flex w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 shadow-lg flex-col overflow-hidden">
              <div className="p-4 border-b bg-red-50 dark:bg-red-950">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg text-red-900 dark:text-red-100">🚨 Emergency Panel</h3>
                  <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-1" />
                    Live Alerts
                  </Badge>
                </div>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">Real-time SOS & Emergency Monitoring</p>
              </div>
              <LiveEmergencyPanel />
            </div>
          </div>
        </div>

        {/* Emergency Panel - Mobile Drawer - Always visible on mobile */}
        <div className="lg:hidden fixed inset-x-0 bottom-0 max-h-[50vh] bg-white dark:bg-gray-900 border-t border-red-300 dark:border-red-700 shadow-2xl rounded-t-2xl overflow-y-auto transform transition-transform duration-300 z-50">
          <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 bg-red-50 dark:bg-red-950">
            <h3 className="font-semibold text-lg text-red-900 dark:text-red-100">🚨 Emergency Panel</h3>
            <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-1" />
              Live Alerts
            </Badge>
          </div>
          <div className="max-h-[40vh] overflow-y-auto">
            <LiveEmergencyPanel />
          </div>
        </div>
      </div>
    </EmergencyContextProvider>
  )
}