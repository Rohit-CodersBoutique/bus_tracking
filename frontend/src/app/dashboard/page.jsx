import { DashboardHeader } from "../../components/dashboard/dashboard-header"
import { QuickActions } from "../../components/dashboard/quick-actions"
import { LeafletMap } from "../../components/dashboard/leaflet-map"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto px-4 py-6 space-y-6">
        <QuickActions />
        <LeafletMap height="500px" showBusList={true} />
      </main>
    </div>
  )
}
