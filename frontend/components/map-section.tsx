"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Phone, Clock, ChevronRight, X } from "lucide-react"

const shelters = [
  {
    id: 1,
    name: "Paws & Hearts Shelter",
    address: "123 Main Street, Brooklyn, NY",
    type: "Shelter",
    hours: "Open 9 AM - 6 PM",
    phone: "+1 (555) 123-4567",
    top: "30%",
    left: "25%",
  },
  {
    id: 2,
    name: "Community Feeding Station",
    address: "456 Oak Avenue, Manhattan, NY",
    type: "Feeding Spot",
    hours: "Open 24 hours",
    phone: "+1 (555) 234-5678",
    top: "45%",
    left: "55%",
  },
  {
    id: 3,
    name: "Safe Haven Rescue",
    address: "789 Elm Blvd, Queens, NY",
    type: "Rescue Center",
    hours: "Open 8 AM - 8 PM",
    phone: "+1 (555) 345-6789",
    top: "60%",
    left: "35%",
  },
  {
    id: 4,
    name: "Stray Friends Clinic",
    address: "321 Pine Road, Bronx, NY",
    type: "Vet Clinic",
    hours: "Open 10 AM - 5 PM",
    phone: "+1 (555) 456-7890",
    top: "25%",
    left: "70%",
  },
]

export function MapSection() {
  const [selectedShelter, setSelectedShelter] = useState<typeof shelters[0] | null>(null)

  return (
    <section id="map" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center text-center">
          <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5 text-sm border border-border">
            Interactive Map
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground font-serif md:text-4xl text-balance">
            Find shelters & feeding spots near you
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            Discover animal shelters, community feeding stations, and rescue centers in your area. Click on a pin to learn more.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-secondary/50 shadow-sm" style={{ height: "520px" }}>
          {/* Map grid background */}
          <div className="absolute inset-0" style={{
            backgroundImage: "radial-gradient(circle, oklch(0.65 0.17 50 / 0.15) 1px, transparent 1px)",
            backgroundSize: "24px 24px"
          }} />
          
          {/* Map street lines */}
          <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <line x1="0%" y1="40%" x2="100%" y2="40%" stroke="oklch(0.65 0.17 50 / 0.12)" strokeWidth="2" />
            <line x1="0%" y1="65%" x2="100%" y2="65%" stroke="oklch(0.65 0.17 50 / 0.08)" strokeWidth="1.5" />
            <line x1="40%" y1="0%" x2="40%" y2="100%" stroke="oklch(0.65 0.17 50 / 0.12)" strokeWidth="2" />
            <line x1="70%" y1="0%" x2="70%" y2="100%" stroke="oklch(0.65 0.17 50 / 0.08)" strokeWidth="1.5" />
            <path d="M 10% 20% Q 30% 50% 60% 30% T 90% 80%" fill="none" stroke="oklch(0.75 0.12 155 / 0.15)" strokeWidth="3" />
          </svg>

          {/* Pins */}
          {shelters.map((shelter) => (
            <button
              key={shelter.id}
              className="absolute z-10 flex flex-col items-center transition-transform hover:scale-110"
              style={{ top: shelter.top, left: shelter.left, transform: "translate(-50%, -100%)" }}
              onClick={() => setSelectedShelter(selectedShelter?.id === shelter.id ? null : shelter)}
              aria-label={`View details for ${shelter.name}`}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-colors ${
                selectedShelter?.id === shelter.id
                  ? "bg-primary ring-4 ring-primary/20"
                  : "bg-primary/90 hover:bg-primary"
              }`}>
                <MapPin className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="mt-1 h-2 w-2 rounded-full bg-primary/40" />
            </button>
          ))}

          {/* Popup Card */}
          {selectedShelter && (
            <Card className="absolute bottom-6 left-6 right-6 z-20 mx-auto max-w-sm shadow-xl md:left-auto md:right-6">
              <CardContent className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-card-foreground">{selectedShelter.name}</h3>
                    <Badge variant="outline" className="mt-1 rounded-full text-xs">{selectedShelter.type}</Badge>
                  </div>
                  <button onClick={() => setSelectedShelter(null)} className="text-muted-foreground hover:text-foreground" aria-label="Close details">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>{selectedShelter.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>{selectedShelter.hours}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0" />
                    <span>{selectedShelter.phone}</span>
                  </div>
                </div>
                <Button className="mt-1 rounded-full" size="sm">
                  Get Directions
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  )
}
