"use client";

import { useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  Clock,
  Shield,
  Users,
  Bus,
  Sparkles,
  Download,
  ArrowRight,
  Waypoints,
  Zap,
  Eye,
  UserCheck,
  Navigation,
  Globe,
} from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary rounded-lg">
              <Bus className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Bus Mitra</h1>
              <p className="text-xs text-muted-foreground">
                A Digital India Initiative
              </p>
            </div>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/tracker"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Live Tracking
            </Link>
            <Link
              href="/admin"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Admin Dashboard
            </Link>
            <Link
              href="/book"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Ticket Booking
            </Link>
            <Link
              href="/security"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Safety First
            </Link>
          </nav>
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <Link href="/dashboard">
                <Button className="bg-primary hover:bg-primary/90">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/auth">
                <Button
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
                >
                  Log In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        {/* Background Image - Increased opacity for better visibility */}
        <div className="absolute inset-0 z-0">
          <img
            src="/modern-government-bus-station-with-digital-display.jpg"
            alt="Modern bus station"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-background/50"></div>
        </div>

        <div className="container mx-auto text-center relative z-10">
          <Badge
            variant="secondary"
            className="mb-6 text-sm px-4 py-2 bg-secondary/10 text-secondary border-secondary/20"
          >
            <Sparkles className="w-4 h-4 mr-2 text-yellow-500" />
            For the Next Generation of Indian Cities
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold text-balance mb-6 text-foreground">
            Smarter Journeys,{" "}
            <span className="block text-primary">Designed for Your City</span>
          </h2>
          <p className="text-xl text-muted-foreground text-balance mb-8 max-w-3xl mx-auto leading-relaxed">
            Bringing advanced public transport technology to the heart of every
            tier 2 and tier 3 city. Simple, efficient, and reliable for your
            daily commute.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/track">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <Navigation className="mr-2 h-5 w-5" />
                Track Your Bus
              </Button>
            </Link>
            <Link href="/book">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-primary text-primary hover:bg-primary hover:text-primary-foreground transform transition-all duration-300 hover:scale-105 bg-transparent"
              >
                <Clock className="mr-2 h-5 w-5" />
                Book & Ride
              </Button>
            </Link>
          </div>

          {/* Government Credentials */}
          <div className="flex flex-wrap justify-center items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <span>Officially Endorsed</span>
            </div>
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-primary" />
              <span>Secure & Reliable</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              <span>Pan-India Presence</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Your Complete Travel Companion
            </h3>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Our integrated platform combines cutting-edge technology with
              user-centric design to revolutionize public transportation across
              India.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-border/50 bg-card">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
                  <Waypoints className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl">Never Miss Your Bus</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Get exact bus locations and accurate arrival predictions so
                  you don't have to wait.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <img
                  src="/digital-map-showing-bus-routes-and-real-time-locat.jpg"
                  alt="Real-time bus tracking interface"
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-primary" /> Dynamic
                    map view
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-primary" />{" "}
                    Predictive ETAs
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-primary" /> Delay
                    alerts
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-border/50 bg-card">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-secondary/10 rounded-full w-fit">
                  <Zap className="h-8 w-8 text-secondary" />
                </div>
                <CardTitle className="text-xl">
                  Go Cashless, Go Seamless
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Book tickets securely and instantly, without needing exact
                  change.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <img
                  src="/smartphone-showing-digital-bus-ticket-with-qr-code.jpg"
                  alt="Digital ticketing system"
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-secondary" /> QR
                    code validation
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-secondary" />{" "}
                    Multiple payment options
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-secondary" /> Easy
                    refunds
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-border/50 bg-card">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
                  <Shield className="h-8 w-8 text-destructive" />
                </div>
                <CardTitle className="text-xl">
                  Your Safety, Our Priority
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  An emergency response system with instant alerts to local
                  authorities.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <img
                  src="/emergency-sos-button-interface-on-smartphone--secu.jpg"
                  alt="Security SOS system"
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-destructive" />{" "}
                    One-tap emergency
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-destructive" />{" "}
                    Location sharing
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-destructive" />{" "}
                    Instant response
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-border/50 bg-card">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-accent/10 rounded-full w-fit">
                  <Users className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="text-xl">Travel Comfortably</CardTitle>
                <CardDescription className="text-muted-foreground">
                  AI-powered crowd monitoring to help you avoid overcrowded
                  buses.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <img
                  src="/ai-crowd-detection-system-showing-bus-occupancy-le.jpg"
                  alt="Crowd detection system"
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-accent" /> Live
                    occupancy levels
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-accent" /> Capacity
                    alerts
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2 text-accent" /> Smart
                    routing
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Building a Smarter Tomorrow for Our Cities
            </h3>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Our impact across India's growing cities speaks for itself.
            </p>
            <img
              src="/diverse-people-using-public-transport-mobile-app-d.jpg"
              alt="Transportation network statistics"
              className="w-full max-w-4xl mx-auto rounded-lg shadow-lg"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center p-6 rounded-lg bg-card border border-border">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                150+
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                Small Cities Covered
              </div>
            </div>
            <div className="text-center p-6 rounded-lg bg-card border border-border">
              <div className="text-4xl md:text-5xl font-bold text-secondary mb-2">
                24/7
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                Live Monitoring
              </div>
            </div>
            <div className="text-center p-6 rounded-lg bg-card border border-border">
              <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                99.8%
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                Reliability Score
              </div>
            </div>
            <div className="text-center p-6 rounded-lg bg-card border border-border">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                5M+
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                Daily Commuters
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/5 via-secondary/5 to-primary/5">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <img
              src="/modern-indian-government-building-with-digital-dis.jpg"
              alt="Government smart transportation initiative"
              className="w-full max-w-2xl mx-auto rounded-lg shadow-xl mb-8"
            />
            <h3 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
              Upgrade Your Daily Commute Today
            </h3>
            <p className="text-lg text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              Join the thousands in your community who are already benefiting
              from our smart transport solution. It's time for a change.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/track">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
                >
                  <Waypoints className="mr-2 h-5 w-5" />
                  Find Your Route
                </Button>
              </Link>
              <Link href="/download">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground transform transition-all duration-300 hover:scale-105 bg-transparent"
                >
                  <Download className="mr-2 h-5 w-5" />
                  Get the Mobile App
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 px-4 bg-muted/20">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-primary rounded-lg">
                  <Bus className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Bus Mitra</h4>
                  <p className="text-xs text-muted-foreground">
                    Digital India Initiative
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Empowering citizens with smart, secure, and efficient public
                transportation solutions.
              </p>
            </div>
            <div>
              <h5 className="font-semibold text-foreground mb-3">Services</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    href="/track"
                    className="hover:text-primary transition-colors"
                  >
                    Live Tracking
                  </Link>
                </li>
                <li>
                  <Link
                    href="/book"
                    className="hover:text-primary transition-colors"
                  >
                    Ticket Booking
                  </Link>
                </li>
                <li>
                  <Link
                    href="/security"
                    className="hover:text-primary transition-colors"
                  >
                    Safety SOS
                  </Link>
                </li>
                <li>
                  <Link
                    href="/crowd"
                    className="hover:text-primary transition-colors"
                  >
                    Crowd Detection
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-foreground mb-3">Support</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    href="/help"
                    className="hover:text-primary transition-colors"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="hover:text-primary transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/feedback"
                    className="hover:text-primary transition-colors"
                  >
                    Feedback
                  </Link>
                </li>
                <li>
                  <Link
                    href="/accessibility"
                    className="hover:text-primary transition-colors"
                  >
                    Accessibility
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-foreground mb-3">Legal</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    href="/privacy"
                    className="hover:text-primary transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="hover:text-primary transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    href="/security"
                    className="hover:text-primary transition-colors"
                  >
                    Security Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
            <p className="mb-2">
              © 2025 Team Phoenicia - Smart India Hackathon 2025
            </p>
            <p>
              Problem Statement ID: 25013 - Real-Time Public Transport Tracking
              for Small Cities
            </p>
            <p className="mt-2 text-xs">
              An Initiative by the Government of Punjab
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
