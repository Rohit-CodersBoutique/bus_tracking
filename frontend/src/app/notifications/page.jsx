import { Card } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { ArrowLeft, Bell, Clock, AlertTriangle, Info } from "lucide-react"
import Link from "next/link"

export default function NotificationsPage() {
  const notifications = [
    {
      id: 1,
      type: "alert",
      title: "Route R2 Delayed",
      message: "Bus R2-104 is running 15 minutes late due to traffic congestion near IT Hub.",
      time: "5 min ago",
      read: false,
    },
    {
      id: 2,
      type: "info",
      title: "New Route Added",
      message: "Route R4 (Mall - Stadium) is now operational with buses every 20 minutes.",
      time: "2 hours ago",
      read: false,
    },
    {
      id: 3,
      type: "success",
      title: "Ticket Booked Successfully",
      message: "Your ticket for Route R1 (City Center - Airport) has been confirmed.",
      time: "1 day ago",
      read: true,
    },
    {
      id: 4,
      type: "alert",
      title: "Service Disruption",
      message: "Route R3 services temporarily suspended due to road maintenance.",
      time: "2 days ago",
      read: true,
    },
  ]

  const getIcon = (type) => {
    switch (type) {
      case "alert":
        return <AlertTriangle className="w-5 h-5 text-destructive" />
      case "info":
        return <Info className="w-5 h-5 text-primary" />
      case "success":
        return <Bell className="w-5 h-5 text-primary" />
      default:
        return <Bell className="w-5 h-5 text-muted-foreground" />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Bell className="w-6 h-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Notifications</h1>
                <p className="text-sm text-muted-foreground">Stay updated with service alerts</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="space-y-4">
          {notifications.map((notification) => (
            <Card key={notification.id} className={`p-4 ${!notification.read ? "border-primary/50" : ""}`}>
              <div className="flex items-start gap-3">
                <div className="mt-1">{getIcon(notification.type)}</div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className={`font-medium ${!notification.read ? "text-foreground" : "text-muted-foreground"}`}>
                      {notification.title}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>{notification.time}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                  {!notification.read && <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}
