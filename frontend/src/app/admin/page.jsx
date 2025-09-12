"use client"

import { useState } from "react"
import { AdminHeader } from "../../components/admin/admin-header"
import { FleetOverview } from "../../components/admin/fleet-overview"
import { LiveMap } from "../../components/admin/live-map"
import { ReportsSection } from "../../components/admin/reports-section"
import { EmergencyAlerts } from "../../components/admin/emergency-alerts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { Map, BarChart3, AlertTriangle, Bus } from "lucide-react"

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Bus className="w-4 h-4" />
              Fleet Overview
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="w-4 h-4" />
              Live Map
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Emergency Alerts
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <FleetOverview />
          </TabsContent>

          <TabsContent value="map">
            <LiveMap />
          </TabsContent>

          <TabsContent value="reports">
            <ReportsSection />
          </TabsContent>

          <TabsContent value="alerts">
            <EmergencyAlerts />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
