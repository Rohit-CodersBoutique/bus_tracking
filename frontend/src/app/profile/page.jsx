"use client";

import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Settings,
  LogOut,
  Bus,
  TrendingUp,
  Clock,
  Globe,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border/50 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Your Profile</h1>
              <p className="text-sm text-muted-foreground">
                Manage your personal and travel information
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Profile Details (Left) */}
          <Card className="p-8 space-y-6">
            <div className="flex items-center gap-6 mb-4">
              <div className="w-24 h-24 rounded-full flex items-center justify-center overflow-hidden">
                <Image
                  src="/placeholder-user.jpg"
                  alt="Profile Picture"
                  width={96}
                  height={96}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Rahul Sharma</h2>
                <p className="text-muted-foreground">Regular Commuter</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                    <Phone className="w-4 h-4" /> Phone Number
                  </label>
                  <Input value="+91 98765 43210" disabled />
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Email (Optional)
                  </label>
                  <Input placeholder="Enter your email" />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Home Location
                </label>
                <Input placeholder="Set your home location" />
              </div>
            </div>
          </Card>

          {/* Account Actions (Right) */}
          <Card className="p-8 space-y-4">
            <h3 className="font-bold text-lg mb-4">Account</h3>
            <div className="grid grid-cols-1 gap-4">
              <Button
                variant="outline"
                className="w-full justify-start space-x-2 p-6 hover:bg-muted/50"
              >
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Settings className="w-4 h-4 text-primary" />
                </div>
                <span className="text-base font-medium">App Settings</span>
              </Button>
              <Link href="/sos" passHref>
                <Button
                  variant="outline"
                  className="w-full justify-start space-x-2 p-6 hover:bg-muted/50"
                >
                  <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                    <Phone className="w-4 h-4 text-accent" />
                  </div>
                  <span className="text-base font-medium">
                    Emergency Contacts
                  </span>
                </Button>
              </Link>
              <Link href="/dashboard" passHref>
                <Button
                  variant="destructive"
                  className="w-full justify-start space-x-2 p-6"
                >
                  <div className="w-8 h-8 bg-destructive/10 rounded-full flex items-center justify-center">
                    <LogOut className="w-4 h-4 text-destructive" />
                  </div>
                  <span className="text-base font-medium">Sign Out</span>
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* Travel Statistics (Bottom) */}
        <Card className="p-8">
          <h3 className="font-bold text-lg mb-4">Travel Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-3xl font-bold text-primary">24</p>
              <p className="text-xs text-muted-foreground">Trips This Month</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-3xl font-bold text-secondary">₹480</p>
              <p className="text-xs text-muted-foreground">Total Spent</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-3xl font-bold text-accent">120 km</p>
              <p className="text-xs text-muted-foreground">Distance Traveled</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-3xl font-bold text-primary">Route 15A</p>
              <p className="text-xs text-muted-foreground">Most Used Route</p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
