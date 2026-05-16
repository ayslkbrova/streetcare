"use client"

import { useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { MapPin, Clock, Phone, Plus } from "lucide-react"
import { ReportPetModal } from "@/components/report-pet-modal"

const pets = [
  {
    id: 1,
    name: "Buddy",
    species: "Dog - Golden Retriever",
    status: "Lost",
    location: "Central Park, Manhattan",
    image: "/images/lost-1.jpg",
    contact: "+1 (555) 123-4567",
    time: "3 hours ago",
    description: "Friendly golden retriever, wearing a blue collar with tags. Last seen near Bethesda Fountain.",
  },
  {
    id: 2,
    name: "Mochi",
    species: "Cat - Siamese",
    status: "Found",
    location: "Williamsburg, Brooklyn",
    image: "/images/lost-2.jpg",
    contact: "+1 (555) 987-6543",
    time: "6 hours ago",
    description: "Found a siamese cat near McCarren Park. Very gentle, no collar. Currently being cared for.",
  },
  {
    id: 3,
    name: "Charlie",
    species: "Dog - Beagle",
    status: "Lost",
    location: "East Village, Manhattan",
    image: "/images/lost-3.jpg",
    contact: "+1 (555) 456-7890",
    time: "1 day ago",
    description: "Small beagle puppy, brown and white. Very shy. Last seen on 2nd Avenue near Tompkins Square Park.",
  },
]

type FilterType = "all" | "Lost" | "Found"

export default function LostFoundPage() {
  const [showReportPet, setShowReportPet] = useState(false)
  const [filter, setFilter] = useState<FilterType>("all")
  const filtered = filter === "all" ? pets : pets.filter((p) => p.status === filter)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
            Lost & Found
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Help reunite lost pets with their families.
          </p>
        </div>
        <Button className="w-fit rounded-full" size="lg" onClick={() => setShowReportPet(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Report Pet
        </Button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {(["all", "Lost", "Found"] as FilterType[]).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            className="rounded-full"
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f}
            {f !== "all" && (
              <span className="ml-1.5 text-xs opacity-70">
                ({pets.filter((p) => p.status === f).length})
              </span>
            )}
          </Button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((pet) => (
          <Link key={pet.id} href={`/dashboard/lost-found/${pet.id}`}>
          <Card className="overflow-hidden border-border/60 transition-shadow hover:shadow-md cursor-pointer">
            <div className="relative aspect-[4/3]">
              <Image
                src={pet.image}
                alt={`Photo of ${pet.name}`}
                fill
                className="object-cover"
              />
              <Badge
                className={`absolute left-3 top-3 rounded-full text-[11px] border-transparent ${
                  pet.status === "Lost"
                    ? "bg-destructive text-white"
                    : "bg-accent text-accent-foreground"
                }`}
              >
                {pet.status}
              </Badge>
            </div>
            <CardContent className="flex flex-col gap-3 p-5">
              <div>
                <h3 className="font-semibold text-foreground">{pet.name}</h3>
                <p className="text-sm text-muted-foreground">{pet.species}</p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {pet.description}
              </p>
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3" />
                  {pet.location}
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3" />
                  {pet.time}
                </div>
              </div>
              <Button variant="outline" className="w-full rounded-full" size="sm">
                <Phone className="mr-2 h-3.5 w-3.5" />
                Contact Owner
              </Button>
            </CardContent>
          </Card>
          </Link>
        ))}
      </div>

      <ReportPetModal open={showReportPet} onOpenChange={setShowReportPet} />
    </div>
  )
}
