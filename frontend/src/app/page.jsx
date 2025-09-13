"use client"

import { useState } from "react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { MapPin, Clock, Shield, Smartphone, Users, Bus } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-secondary/10">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bus className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Bus Mitra</h1>
          </div>
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <Link href="/dashboard">
                <Button>Dashboard</Button>
              </Link>
            ) : (
              <Link href="/auth">
                <Button>Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          {/* <Badge variant="secondary" className="mb-4">
            Smart India Hackathon 2025
          </Badge> */}
          <h2 className="text-4xl md:text-6xl font-bold text-balance mb-6">
            Smart Transit for
            <span className="text-primary"> Small Cities</span>
          </h2>
          <p className="text-xl text-muted-foreground text-balance mb-8 max-w-2xl mx-auto">
            Real-time public transport tracking, booking, and safety features designed specifically for tier-2 cities.
            Never miss your bus again.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/track">
              <Button size="lg" className="w-full sm:w-auto">
                <MapPin className="mr-2 h-5 w-5" />
                Track Buses
              </Button>
            </Link>
            <Link href="/book">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                <Clock className="mr-2 h-5 w-5" />
                Book Tickets
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">Built for Small Cities, Designed for Everyone</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <MapPin className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Real-Time Tracking</CardTitle>
                <CardDescription>
                  Live GPS tracking with AI-powered ETA predictions and delay notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Live bus locations on Google Maps</li>
                  <li>• Accurate arrival predictions</li>
                  <li>• Route optimization</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Smartphone className="h-10 w-10 text-secondary mb-2" />
                <CardTitle>Mobile-First Design</CardTitle>
                <CardDescription>
                  Optimized for 2G/3G networks with offline capabilities and accessibility features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Works on slow networks</li>
                  <li>• Multi-language support</li>
                  <li>• High contrast mode</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 text-destructive mb-2" />
                <CardTitle>Safety First</CardTitle>
                <CardDescription>Integrated SOS system with direct connection to police control rooms</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Double-tap SOS button</li>
                  <li>• Automatic location sharing</li>
                  <li>• Emergency contacts</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary">50+</div>
              <div className="text-sm text-muted-foreground">Cities Ready</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-secondary">24/7</div>
              <div className="text-sm text-muted-foreground">Live Tracking</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">99%</div>
              <div className="text-sm text-muted-foreground">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-secondary">2G+</div>
              <div className="text-sm text-muted-foreground">Network Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary/5">
        <div className="container mx-auto text-center">
          <h3 className="text-3xl font-bold mb-4">Ready to Transform Public Transport?</h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of commuters already using Bus Mitra to make their daily travel safer, more predictable, and
            stress-free.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth">
              <Button size="lg" className="w-full sm:w-auto">
                <Users className="mr-2 h-5 w-5" />
                Get Started
              </Button>
            </Link>
            <Link href="/admin">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                Admin Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 bg-background">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 Team Phoenicia - Smart India Hackathon 2025</p>
          <p className="mt-2">Problem Statement ID: 25013 - Real-Time Public Transport Tracking for Small Cities</p>
        </div>
      </footer>
    </div>
  )
}
