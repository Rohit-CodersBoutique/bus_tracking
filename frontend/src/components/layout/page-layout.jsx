"use client"

import { NavigationBar } from "../navigation/navigation-bar"
import { FloatingSOSButton } from "../sos/floating-sos-button"
import { usePathname } from "next/navigation"

export function PageLayout({ children, showBackButton = false, title = null, showSOS = true }) {
  const pathname = usePathname()
  
  // Don't show navigation and SOS on auth and home pages
  const isAuthPage = pathname === "/auth" || pathname === "/"
  
  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationBar showBackButton={showBackButton} title={title} />
      <main className="pb-20">
        {children}
      </main>
      {showSOS && <FloatingSOSButton />}
    </div>
  )
}