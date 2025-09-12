"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent } from "../ui/card";
import { MapPin, ArrowUpDown, Calendar, Search } from "lucide-react";

// Props: onRouteSelect(origin, destination, date)

const popularRoutes = [
  { from: "Central Station", to: "University Gate", duration: "25 min" },
  { from: "City Mall", to: "Hospital Junction", duration: "18 min" },
  { from: "Railway Station", to: "Tech Park", duration: "35 min" },
  { from: "Market Square", to: "Sports Complex", duration: "22 min" },
];

const busStops = [
  "Central Station",
  "Market Square",
  "City Mall",
  "University Gate",
  "Hospital Junction",
  "Railway Station",
  "Tech Park",
  "Shopping Complex",
  "Residential Area",
  "Sports Complex",
  "Library Square",
  "College Road",
];

export function RouteSelector({ onRouteSelect }) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] =
    useState(false);

  const handleSwapLocations = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (origin && destination && origin !== destination) {
      onRouteSelect(origin, destination, date);
    }
  };

  const filteredOriginStops = busStops.filter(
    (stop) =>
      stop.toLowerCase().includes(origin.toLowerCase()) && stop !== destination
  );

  const filteredDestinationStops = busStops.filter(
    (stop) =>
      stop.toLowerCase().includes(destination.toLowerCase()) && stop !== origin
  );

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Origin Input */}
        <div className="space-y-2 relative">
          <Label htmlFor="origin">From</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-primary" />
            <Input
              id="origin"
              placeholder="Enter pickup location"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              onFocus={() => setShowOriginSuggestions(true)}
              onBlur={() =>
                setTimeout(() => setShowOriginSuggestions(false), 200)
              }
              className="pl-10"
              required
            />
          </div>

          {showOriginSuggestions && filteredOriginStops.length > 0 && (
            <Card className="absolute z-10 w-full mt-1">
              <CardContent className="p-2">
                {filteredOriginStops.slice(0, 5).map((stop) => (
                  <div
                    key={stop}
                    className="p-2 hover:bg-muted rounded cursor-pointer text-sm"
                    onClick={() => {
                      setOrigin(stop);
                      setShowOriginSuggestions(false);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      {stop}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleSwapLocations}
            className="rounded-full bg-transparent"
          >
            <ArrowUpDown className="w-4 h-4" />
          </Button>
        </div>

        {/* Destination Input */}
        <div className="space-y-2 relative">
          <Label htmlFor="destination">To</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary" />
            <Input
              id="destination"
              placeholder="Enter destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onFocus={() => setShowDestinationSuggestions(true)}
              onBlur={() =>
                setTimeout(() => setShowDestinationSuggestions(false), 200)
              }
              className="pl-10"
              required
            />
          </div>

          {showDestinationSuggestions &&
            filteredDestinationStops.length > 0 && (
              <Card className="absolute z-10 w-full mt-1">
                <CardContent className="p-2">
                  {filteredDestinationStops.slice(0, 5).map((stop) => (
                    <div
                      key={stop}
                      className="p-2 hover:bg-muted rounded cursor-pointer text-sm"
                      onClick={() => {
                        setDestination(stop);
                        setShowDestinationSuggestions(false);
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3 h-3 text-muted-foreground" />
                        {stop}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
        </div>

        {/* Date Input */}
        <div className="space-y-2">
          <Label htmlFor="date">Travel Date</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="pl-10"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={!origin || !destination || origin === destination}
        >
          <Search className="w-4 h-4 mr-2" />
          Search Buses
        </Button>
      </form>

      {/* Popular Routes */}
      <div className="space-y-3">
        <h3 className="font-medium text-sm text-muted-foreground">
          Popular Routes
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {popularRoutes.map((route, index) => (
            <Card
              key={index}
              className="cursor-pointer hover:shadow-md transition-shadow"
            >
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <span className="font-medium">{route.from}</span>
                    </div>
                    <ArrowUpDown className="w-3 h-3 text-muted-foreground rotate-90" />
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-secondary rounded-full" />
                      <span className="font-medium">{route.to}</span>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {route.duration}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
