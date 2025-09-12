import { Card } from "../ui/card"
import { Bus, Ticket, MapPin, AlertTriangle } from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  const actions = [
    {
      icon: Bus,
      label: "Track Bus",
      description: "Live location",
      color: "text-primary",
      bgColor: "bg-primary/10",
      href: "/track",
    },
    {
      icon: Ticket,
      label: "Book Ticket",
      description: "Quick booking",
      color: "text-secondary",
      bgColor: "bg-secondary/10",
      href: "/book",
    },
    {
      icon: MapPin,
      label: "Find Routes",
      description: "Best routes",
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
      href: "/routes",
    },
    {
      icon: AlertTriangle,
      label: "SOS",
      description: "Emergency",
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      href: "/sos",
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {actions.map((action) => (
        <Link key={action.label} href={action.href}>
          <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer group">
            <div className="flex flex-col items-center text-center space-y-2">
              <div
                className={`w-12 h-12 rounded-full ${action.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}
              >
                <action.icon className={`w-6 h-6 ${action.color}`} />
              </div>
              <div>
                <h3 className="font-medium text-sm">{action.label}</h3>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
