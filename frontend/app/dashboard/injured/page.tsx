"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart, MapPin, Clock, AlertTriangle, Plus } from "lucide-react"
import { ReportAnimalModal } from "@/components/report-animal-modal"

const animals = [
  {
    id: 1,
    name: "Luna",
    species: "Cat",
    condition: "Broken leg - needs surgery",
    location: "Oak Street, Brooklyn",
    image: "/images/animal-1.jpg",
    raised: 1840,
    goal: 2500,
    urgency: "Urgent",
    time: "2 hours ago",
  },
  {
    id: 2,
    name: "Max",
    species: "Dog",
    condition: "Malnutrition and skin infection",
    location: "Riverside Park, Manhattan",
    image: "/images/animal-2.jpg",
    raised: 920,
    goal: 1500,
    urgency: "Moderate",
    time: "5 hours ago",
  },
  {
    id: 3,
    name: "Whiskers",
    species: "Cat",
    condition: "Eye infection - needs treatment",
    location: "Greenpoint, Brooklyn",
    image: "/images/animal-3.jpg",
    raised: 380,
    goal: 800,
    urgency: "Low",
    time: "1 day ago",
  },
]

export default function InjuredAnimalsPage() {
  const [showReportModal, setShowReportModal] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
            Injured Animals
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Animals in need of medical attention and community support.
          </p>
        </div>
        <Button
          className="w-fit rounded-full"
          size="lg"
          onClick={() => setShowReportModal(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          Report Animal
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {animals.map((animal) => (
          <Link key={animal.id} href={`/dashboard/injured/${animal.id}`}>
          <Card className="overflow-hidden border-border/60 transition-shadow hover:shadow-md cursor-pointer">
            <div className="relative aspect-[4/3]">
              <Image
                src={animal.image}
                alt={`Photo of ${animal.name}`}
                fill
                className="object-cover"
              />
              <Badge
                className={`absolute left-3 top-3 rounded-full text-[11px] ${
                  animal.urgency === "Urgent"
                    ? "bg-destructive text-white border-transparent"
                    : animal.urgency === "Moderate"
                      ? "bg-primary text-primary-foreground border-transparent"
                      : "bg-secondary text-secondary-foreground border-transparent"
                }`}
              >
                <AlertTriangle className="mr-1 h-3 w-3" />
                {animal.urgency}
              </Badge>
            </div>
            <CardContent className="flex flex-col gap-3 p-5">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">{animal.name}</h3>
                  <Badge variant="secondary" className="rounded-full text-[11px]">
                    {animal.species}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {animal.condition}
                </p>
              </div>

              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3" />
                  {animal.location}
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3" />
                  Reported {animal.time}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <span className="font-semibold text-primary">
                    ${animal.raised.toLocaleString()}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    of ${animal.goal.toLocaleString()}
                  </span>
                </div>
                <Progress
                  value={(animal.raised / animal.goal) * 100}
                  className="h-2"
                />
              </div>

              <Button className="w-full rounded-full" size="sm">
                <Heart className="mr-2 h-3.5 w-3.5" />
                Donate Now
              </Button>
            </CardContent>
          </Card>
          </Link>
        ))}
      </div>

      <ReportAnimalModal
        open={showReportModal}
        onOpenChange={setShowReportModal}
      />
    </div>
  )
}
