"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { MapPin, Search, Menu, Bell, User, ArrowLeft, Home } from "lucide-react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"

export function NavigationBar({ showBackButton = false, title = null }) {
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()
  const pathname = usePathname()

  const getPageTitle = () => {
    if (title) return title
    
    switch (pathname) {
      case "/dashboard":
        return "Dashboard"
      case "/track":
        return "Track Bus"
      case "/book":
        return "Book Ticket"
      case "/routes":
        return "Find Routes"
      case "/sos":
        return "Emergency SOS"
      case "/profile":
        return "Profile"
      case "/notifications":
        return "Notifications"
      default:
        return "Bus Mitra"
    }
  }

  const handleBack = () => {
    if (pathname === "/dashboard") {
      router.push("/")
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <header className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {showBackButton || pathname !== "/dashboard" ? (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleBack}
                className="hover:bg-blue-50 text-blue-600"
              >
                {pathname === "/dashboard" ? (
                  <Home className="w-5 h-5" />
                ) : (
                  <ArrowLeft className="w-5 h-5" />
                )}
              </Button>
            ) : (
              <Button variant="ghost" size="sm" className="md:hidden">
                <Menu className="w-5 h-5" />
              </Button>
            )}
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {getPageTitle()}
              </h1>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <MapPin className="w-3 h-3" />
                <span>Angul, Odisha</span>
                <span className="mx-1">•</span>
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

          <div className="flex items-center gap-3">
            <Link href="/notifications">
              <Button variant="ghost" size="sm" className="relative hover:bg-blue-50 text-blue-600">
                <Bell className="w-5 h-5" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></div>
              </Button>
            </Link>
            <Link href="/profile">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center cursor-pointer hover:from-blue-200 hover:to-purple-200 transition-all duration-300">
                <User className="w-5 h-5 text-blue-600" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}