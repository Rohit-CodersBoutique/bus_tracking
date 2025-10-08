"use client"

import { EmergencyAlerts } from "../../../components/admin/emergency-alerts"
import { EmergencyContextProvider } from "../../../contexts/emergency-context"

export default function EmergencyAlertsPage() {
  return (
    <EmergencyContextProvider>
      <div className="min-h-screen bg-gray-50 p-6">
        <EmergencyAlerts />
      </div>
    </EmergencyContextProvider>
  )
}