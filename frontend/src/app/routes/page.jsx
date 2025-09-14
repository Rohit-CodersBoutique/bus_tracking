"use client"

import { PageLayout } from "../../components/layout/page-layout"
import { Card } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { useRoutes } from "../../hooks/useRoutes"
import { MapPin, Clock, Users, RefreshCw } from "lucide-react"
import Link from "next/link"

export default function RoutesPage() {
  const { routes, loading, error, refreshRoutes } = useRoutes()

  if (loading) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
            <div className="h-32 bg-gray-200 rounded-lg"></div>
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        {error && (
          <Card className="mb-4 bg-red-50 border-red-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-red-700">{error}</p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={refreshRoutes}
                className="border-red-300 text-red-700"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </div>
          </Card>
        )}
        
        <div className="space-y-4">
          {routes.map((route) => (
            <Card key={route.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{route.name}</h3>
                  <p className="text-sm text-muted-foreground">Route {route.id}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary">₹{route.fare || 0}</p>
                  <p className="text-xs text-muted-foreground">per person</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{(route.stops || []).length} stops</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>
                      {route.duration || 'N/A'} • {route.frequency || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{route.activeBuses || 0} buses active</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Route Stops:</p>
                  <div className="flex flex-wrap gap-1">
                    {(route.stops || []).map((stop, index) => (
                      <span key={stop} className="text-xs bg-muted px-2 py-1 rounded-full">
                        {stop}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Link href={`/track?route=${route.id}`} className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                    Track Buses
                  </Button>
                </Link>
                <Link href={`/book?route=${route.id}`} className="flex-1">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">Book Ticket</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </PageLayout>
  )
}
