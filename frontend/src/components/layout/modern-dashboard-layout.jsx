"use client"

import { useState } from "react"
import { NavigationSidebar } from "../../components/layout/navigation-sidebar"
import { DashboardContent } from "../../components/dashboard/dashboard-content"
import { CompactMapView } from "../../components/dashboard/compact-map-view"
import { FloatingSOSButton } from "../../components/sos/floating-sos-button"
import { usePathname } from "next/navigation"
import { useResponsive } from "../../hooks/useResponsive"
import { Menu, MapPin } from "lucide-react"

export function ModernDashboardLayout({ children, showSOS = true }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const { isMobile, isDesktop } = useResponsive()
  
  // Don't show this layout on auth and home pages
  const isAuthPage = pathname === "/auth" || pathname === "/"
  
  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Mobile Header Bar */}
      {isMobile && (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <button
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-teal-500 hover:bg-teal-600 transition-colors shadow-sm"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-white" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <div className="text-sm font-medium text-gray-900">Bus Mitra</div>
          </div>
          
          <div className="w-10 h-10" /> {/* Spacer for centering */}
        </header>
      )}

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar */}
      <NavigationSidebar 
        open={sidebarOpen} 
        onOpenChange={setSidebarOpen} 
      />

      {/* Main Content Area */}
      <div className={`lg:pl-64 flex flex-1 min-h-screen ${isMobile ? 'pt-16' : ''}`}>
        {/* Center Content */}
        <main className="flex-1 p-4 lg:p-6 max-w-full overflow-x-hidden">
          {children || <DashboardContent />}
        </main>

        {/* Right Map View - Hidden on mobile/tablet, visible on desktop */}
        {isDesktop && (
          <aside className="w-80 p-4 border-l border-border bg-card/50">
            <CompactMapView />
          </aside>
        )}
      </div>

      {/* Floating SOS Button - Positioned for mobile accessibility */}
      {showSOS && (
        <FloatingSOSButton 
          className={isMobile ? "bottom-20 right-4" : "bottom-8 right-8"}
        />
      )}

      {/* Mobile Bottom Safe Area */}
      {isMobile && (
        <div className="h-16 bg-transparent" aria-hidden="true" />
      )}
    </div>
  )
}