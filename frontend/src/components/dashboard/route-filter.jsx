"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Card, CardContent } from "../ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Filter, X } from "lucide-react"

// Props: onFilterChange(filters: { route, status, occupancy })

export function RouteFilter({ onFilterChange }) {
  const [activeFilters, setActiveFilters] = useState({})

  const routes = ["All Routes", "Route 15A", "Route 22B", "Route 8C", "Route 12D", "Route 5E"]
  const statuses = ["All Status", "on-time", "delayed", "breakdown"]
  const occupancies = ["All Occupancy", "Low", "Medium", "High"]

  const updateFilter = (key, value) => {
    const newFilters = {
      ...activeFilters,
      [key]:
        value === `All ${key.charAt(0).toUpperCase() + key.slice(1)}` ||
        value === "All Routes" ||
        value === "All Status" ||
        value === "All Occupancy"
          ? undefined
          : value,
    }
    setActiveFilters(newFilters)
    onFilterChange(newFilters)
  }

  const clearFilters = () => {
    setActiveFilters({})
    onFilterChange({})
  }

  const hasActiveFilters = Object.values(activeFilters).some((filter) => filter !== undefined)

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium text-sm">Filters</span>
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-4 h-4 mr-1" />
              Clear All
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Select onValueChange={(value) => updateFilter("route", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Route" />
            </SelectTrigger>
            <SelectContent>
              {routes.map((route) => (
                <SelectItem key={route} value={route}>
                  {route}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select onValueChange={(value) => updateFilter("status", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select onValueChange={(value) => updateFilter("occupancy", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Occupancy" />
            </SelectTrigger>
            <SelectContent>
              {occupancies.map((occupancy) => (
                <SelectItem key={occupancy} value={occupancy}>
                  {occupancy}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(activeFilters).map(
              ([key, value]) =>
                value && (
                  <Badge key={key} variant="secondary" className="flex items-center gap-1">
                    {key}: {value}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => updateFilter(key, "")} />
                  </Badge>
                ),
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
