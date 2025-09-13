"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "../../lib/utils"
import { 
  Home, 
  Bus, 
  Ticket, 
  MapPin, 
  Bell, 
  User, 
  Settings,
  AlertTriangle,
  Navigation,
  Clock,
  X
} from "lucide-react"

const navigationItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: Home,
    description: "Overview"
  },
  {
    label: "Track Bus",
    href: "/track",
    icon: Bus,
    description: "Live tracking"
  },
  {
    label: "Book Ticket",
    href: "/book",
    icon: Ticket,
    description: "Quick booking"
  },
  {
    label: "Routes",
    href: "/routes",
    icon: MapPin,
    description: "Find routes"
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: Bell,
    description: "Alerts & updates"
  },
  {
    label: "Profile",
    href: "/profile",
    icon: User,
    description: "Account settings"
  }
]

const quickActions = [
  {
    label: "Emergency SOS",
    href: "/sos",
    icon: AlertTriangle,
    className: "sos-alert text-destructive-foreground"
  }
]

export function NavigationSidebar({ open, onOpenChange }) {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={cn(
        "fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-900 border-r-2 border-gray-200 dark:border-gray-700 shadow-2xl transform transition-all duration-300 ease-in-out z-50",
        "lg:translate-x-0",
        open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      )}>
        {/* Header - Fixed */}
        <div className="bg-teal-600 text-white p-4 lg:p-6 border-b border-teal-700 shadow-lg relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg lg:text-xl font-bold text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center">
                  <span className="text-gray-900 font-black text-sm">🚌</span>
                </div>
                Bus Mitra
              </h1>
              <p className="text-xs lg:text-sm text-teal-100 mt-1">
                Smart Transit Hub
              </p>
            </div>
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-teal-700 text-white transition-colors"
              onClick={() => onOpenChange(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Location & Time */}
          <div className="mt-4 space-y-1">
            <div className="flex items-center gap-2 text-xs text-teal-100">
              <Navigation className="w-3 h-3" />
              <span>Angul, Odisha</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-teal-100">
              <Clock className="w-3 h-3" />
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border/30 hover:scrollbar-thumb-border/50">
          {/* Navigation Menu */}
          <nav className="p-4 space-y-1">
            <div className="mb-6">
              <div className="text-xs font-bold tracking-wider text-gray-600 dark:text-gray-400 uppercase mb-3 px-2 flex items-center gap-2">
                <div className="w-1 h-4 bg-teal-500 rounded-full"></div>
                Navigation
              </div>
              <div className="space-y-1">
                {navigationItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                        "hover:bg-teal-50 dark:hover:bg-gray-800 hover:text-teal-700 dark:hover:text-teal-400 hover:shadow-sm border border-transparent hover:border-teal-200 dark:hover:border-teal-700",
                        "focus:outline-none focus:ring-2 focus:ring-teal-500/50",
                        isActive && "bg-teal-600 text-white shadow-lg transform scale-[1.02] border-teal-500"
                      )}
                      onClick={() => onOpenChange(false)}
                    >
                      {isActive && (
                        <div className="absolute inset-0 bg-gradient-to-r from-teal-600 to-teal-500 rounded-xl" />
                      )}
                      <item.icon className={cn(
                        "w-5 h-5 transition-all duration-200 relative z-10 flex-shrink-0",
                        isActive ? "text-white" : "text-gray-700 dark:text-gray-300 group-hover:text-teal-600 dark:group-hover:text-teal-400 group-hover:scale-110"
                      )} />
                      <div className="flex-1 min-w-0 relative z-10">
                        <p className={cn(
                          "text-sm font-medium transition-colors",
                          isActive ? "text-white" : "text-gray-900 dark:text-gray-100"
                        )}>
                          {item.label}
                        </p>
                        <p className={cn(
                          "text-xs transition-colors",
                          isActive ? "text-teal-100" : "text-gray-600 dark:text-gray-400"
                        )}>
                          {item.description}
                        </p>
                      </div>
                      {isActive && (
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse relative z-10" />
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Emergency Section */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="text-xs font-bold tracking-wider text-red-600 dark:text-red-400 uppercase mb-3 px-2 flex items-center gap-2">
                <div className="w-1 h-4 bg-red-500 rounded-full animate-pulse"></div>
                Emergency
              </div>
              <div className="space-y-1">
                {quickActions.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 relative overflow-hidden",
                      "bg-red-600 text-white hover:bg-red-700",
                      "hover:shadow-xl hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-red-500/50"
                    )}
                    onClick={() => onOpenChange(false)}
                  >
                    <action.icon className="w-5 h-5 relative z-10 text-white" />
                    <span className="text-sm font-bold relative z-10 text-white">
                      {action.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        </div>

        {/* Footer - Fixed */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm relative z-10">
          <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-100 to-yellow-100 dark:from-teal-900 dark:to-yellow-900 rounded-xl flex items-center justify-center ring-2 ring-teal-200 dark:ring-teal-700">
                <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Commuter</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                  Premium Member
                </p>
              </div>
              <Link 
                href="/settings"
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors group"
                title="Settings"
              >
                <Settings className="w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}