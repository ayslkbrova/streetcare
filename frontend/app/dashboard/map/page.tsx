"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Phone, Clock, X, Navigation } from "lucide-react"

const pins = [
  {
    id: 1,
    name: "Riverside Community Shelter",
    type: "Shelter",
    address: "142 Riverside Dr, Brooklyn, NY",
    phone: "+1 (555) 234-5678",
    hours: "8 AM - 8 PM",
    animals: 12,
    top: "32%",
    left: "28%",
  },
  {
    id: 2,
    name: "Central Park Feeding Station",
    type: "Feeding Spot",
    address: "Central Park West, Manhattan, NY",
    phone: "+1 (555) 876-5432",
    hours: "6 AM - 10 PM",
    animals: 8,
    top: "22%",
    left: "52%",
  },
  {
    id: 3,
    name: "Brooklyn Heights Cat Colony",
    type: "Colony",
    address: "89 Montague St, Brooklyn, NY",
    phone: "+1 (555) 345-6789",
    hours: "24/7",
    animals: 20,
    top: "55%",
    left: "38%",
  },
  {
    id: 4,
    name: "East Village Dog Rescue",
    type: "Shelter",
    address: "234 E 9th St, Manhattan, NY",
    phone: "+1 (555) 456-7890",
    hours: "9 AM - 6 PM",
    animals: 6,
    top: "40%",
    left: "65%",
  },
  {
    id: 5,
    name: "Greenpoint Animal Haven",
    type: "Shelter",
    address: "567 Manhattan Ave, Brooklyn, NY",
    phone: "+1 (555) 567-8901",
    hours: "7 AM - 9 PM",
    animals: 15,
    top: "68%",
    left: "72%",
  },
]

export default function MapPage() {
  const [selectedPin, setSelectedPin] = useState<(typeof pins)[0] | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
          Shelter Map
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Explore shelter locations and feeding stations in your area.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Map */}
        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-secondary/30 lg:col-span-2" style={{ minHeight: "500px" }}>
          {/* Map grid background */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,0,0,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.06) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          {/* Streets simulation */}
          <div className="absolute inset-0">
            <div className="absolute left-0 right-0 top-1/3 h-px bg-border/80" />
            <div className="absolute left-0 right-0 top-2/3 h-px bg-border/80" />
            <div className="absolute bottom-0 left-1/4 top-0 w-px bg-border/80" />
            <div className="absolute bottom-0 left-1/2 top-0 w-px bg-border/80" />
            <div className="absolute bottom-0 left-3/4 top-0 w-px bg-border/80" />
          </div>

          {/* Label */}
          <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-lg bg-card/90 px-3 py-2 shadow-sm backdrop-blur-sm">
            <Navigation className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-foreground">New York City Area</span>
          </div>

          {/* Pins */}
          {pins.map((pin) => (
            <button
              key={pin.id}
              className={`absolute z-20 flex -translate-x-1/2 -translate-y-full flex-col items-center transition-transform hover:scale-110 ${
                selectedPin?.id === pin.id ? "scale-110" : ""
              }`}
              style={{ top: pin.top, left: pin.left }}
              onClick={() =>
                setSelectedPin(selectedPin?.id === pin.id ? null : pin)
              }
              aria-label={`View details for ${pin.name}`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-md ${
                  selectedPin?.id === pin.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-card bg-card text-primary"
                }`}
              >
                <MapPin className="h-5 w-5" />
              </div>
              <div className="mt-0.5 h-2 w-0.5 bg-foreground/30" />
            </button>
          ))}
        </div>

        {/* Side panel */}
        <div className="flex flex-col gap-4">
          {selectedPin ? (
            <Card className="border-border/60">
              <CardHeader className="flex flex-row items-start justify-between pb-3">
                <div>
                  <Badge variant="secondary" className="mb-2 rounded-full text-[11px]">
                    {selectedPin.type}
                  </Badge>
                  <CardTitle className="text-lg leading-tight">
                    {selectedPin.name}
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={() => setSelectedPin(null)}
                  aria-label="Close details"
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {selectedPin.address}
                    </span>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {selectedPin.phone}
                    </span>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {selectedPin.hours}
                    </span>
                  </div>
                  <div className="mt-2 rounded-lg bg-secondary/70 px-4 py-3">
                    <p className="text-sm font-medium text-foreground">
                      {selectedPin.animals} animals currently sheltered
                    </p>
                  </div>
                  <Button className="mt-2 w-full rounded-full">
                    Get Directions
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/60">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <MapPin className="h-7 w-7 text-primary" />
                </div>
                <p className="mt-4 font-medium text-foreground">
                  Select a Pin
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Click on a map pin to view shelter details.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Nearby list */}
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                All Locations ({pins.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                {pins.map((pin) => (
                  <button
                    key={pin.id}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      selectedPin?.id === pin.id
                        ? "bg-primary/10"
                        : "hover:bg-secondary/70"
                    }`}
                    onClick={() => setSelectedPin(pin)}
                  >
                    <MapPin
                      className={`h-4 w-4 shrink-0 ${
                        selectedPin?.id === pin.id
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {pin.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {pin.type} &middot; {pin.animals} animals
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
