import { Card } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { ArrowLeft, MapPin, Clock, Users } from "lucide-react"
import Link from "next/link"

export default function RoutesPage() {
  const routes = [
    {
      id: "R1",
      name: "City Center - Airport",
      stops: ["City Center", "Mall Road", "University", "Tech Park", "Airport"],
      duration: "45 min",
      frequency: "Every 15 min",
      fare: "₹25",
      activeBuses: 4,
    },
    {
      id: "R2",
      name: "Railway Station - IT Hub",
      stops: ["Railway Station", "Bus Stand", "Hospital", "IT Hub"],
      duration: "30 min",
      frequency: "Every 10 min",
      fare: "₹20",
      activeBuses: 6,
    },
    {
      id: "R3",
      name: "Old City - New Town",
      stops: ["Old City", "Market Square", "Stadium", "New Town"],
      duration: "35 min",
      frequency: "Every 20 min",
      fare: "₹18",
      activeBuses: 3,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Bus Routes</h1>
              <p className="text-sm text-muted-foreground">Find the best routes for your journey</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="space-y-4">
          {routes.map((route) => (
            <Card key={route.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{route.name}</h3>
                  <p className="text-sm text-muted-foreground">Route {route.id}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary">{route.fare}</p>
                  <p className="text-xs text-muted-foreground">per person</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{route.stops.length} stops</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>
                      {route.duration} • {route.frequency}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{route.activeBuses} buses active</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Route Stops:</p>
                  <div className="flex flex-wrap gap-1">
                    {route.stops.map((stop, index) => (
                      <span key={stop} className="text-xs bg-muted px-2 py-1 rounded-full">
                        {stop}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Link href={`/track?route=${route.id}`} className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    Track Buses
                  </Button>
                </Link>
                <Link href={`/book?route=${route.id}`} className="flex-1">
                  <Button className="w-full">Book Ticket</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}
