"use client"

import { use } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Heart,
  MapPin,
  Clock,
  AlertTriangle,
  ArrowLeft,
  Share2,
  User,
  Phone,
} from "lucide-react"

const animals: Record<string, {
  id: number
  name: string
  species: string
  condition: string
  description: string
  location: string
  image: string
  raised: number
  goal: number
  urgency: string
  time: string
  reportedBy: string
  contact: string
  donors: number
}> = {
  "1": {
    id: 1,
    name: "Luna",
    species: "Cat",
    condition: "Broken leg - needs surgery",
    description:
      "Luna was found limping near Oak Street with a severely broken front leg. She is a friendly tabby cat, approximately 2 years old. She needs surgery as soon as possible to prevent permanent damage. Luna is currently being kept safe by a local volunteer but requires professional veterinary care urgently. Any contribution towards her surgery and recovery would be greatly appreciated.",
    location: "Oak Street, Brooklyn",
    image: "/images/animal-1.jpg",
    raised: 1840,
    goal: 2500,
    urgency: "Urgent",
    time: "2 hours ago",
    reportedBy: "Sarah M.",
    contact: "+1 (555) 123-4567",
    donors: 28,
  },
  "2": {
    id: 2,
    name: "Max",
    species: "Dog",
    condition: "Malnutrition and skin infection",
    description:
      "Max is a medium-sized mixed breed dog found wandering near Riverside Park. He is severely underweight and suffering from a widespread skin infection. He is gentle and responds well to people, suggesting he may have been a pet at some point. Max needs nutritional support, skin treatment, and a safe environment to recover.",
    location: "Riverside Park, Manhattan",
    image: "/images/animal-2.jpg",
    raised: 920,
    goal: 1500,
    urgency: "Moderate",
    time: "5 hours ago",
    reportedBy: "James K.",
    contact: "+1 (555) 234-5678",
    donors: 14,
  },
  "3": {
    id: 3,
    name: "Whiskers",
    species: "Cat",
    condition: "Eye infection - needs treatment",
    description:
      "Whiskers is a senior cat found in the Greenpoint neighborhood with a noticeable eye infection in his left eye. He appears to be around 8-10 years old and is very calm. The infection needs professional treatment to prevent vision loss. Whiskers is being monitored by a community member and needs funds for vet visits and medication.",
    location: "Greenpoint, Brooklyn",
    image: "/images/animal-3.jpg",
    raised: 380,
    goal: 800,
    urgency: "Low",
    time: "1 day ago",
    reportedBy: "Emily R.",
    contact: "+1 (555) 345-6789",
    donors: 9,
  },
}

export default function AnimalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const animal = animals[id]

  if (!animal) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-lg text-muted-foreground">Animal not found.</p>
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/dashboard/injured">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Injured Animals
          </Link>
        </Button>
      </div>
    )
  }

  const percentage = (animal.raised / animal.goal) * 100

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground" asChild>
          <Link href="/dashboard/injured">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Injured Animals
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column - Image and info */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
            <Image
              src={animal.image}
              alt={`Photo of ${animal.name}`}
              fill
              className="object-cover"
            />
            <Badge
              className={`absolute left-4 top-4 rounded-full text-xs ${
                animal.urgency === "Urgent"
                  ? "bg-destructive text-white border-transparent"
                  : animal.urgency === "Moderate"
                    ? "bg-primary text-primary-foreground border-transparent"
                    : "bg-secondary text-secondary-foreground border-transparent"
              }`}
            >
              <AlertTriangle className="mr-1 h-3.5 w-3.5" />
              {animal.urgency}
            </Badge>
          </div>

          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
                {animal.name}
              </h1>
              <Badge variant="secondary" className="rounded-full">
                {animal.species}
              </Badge>
            </div>
            <p className="mt-1 text-base font-medium text-muted-foreground">
              {animal.condition}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {animal.location}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              Reported {animal.time}
            </div>
            <div className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              Reported by {animal.reportedBy}
            </div>
          </div>

          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 text-base font-semibold text-foreground">About this case</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {animal.description}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 text-base font-semibold text-foreground">Contact Information</h2>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{animal.reportedBy}</p>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    {animal.contact}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column - Donation card */}
        <div className="flex flex-col gap-4">
          <Card className="sticky top-24 border-border/60">
            <CardContent className="flex flex-col gap-5 p-5">
              <div>
                <h2 className="text-base font-semibold text-foreground">Donation Progress</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {animal.donors} people have donated
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-primary font-serif">
                    ${animal.raised.toLocaleString()}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    of ${animal.goal.toLocaleString()}
                  </span>
                </div>
                <Progress value={percentage} className="h-3" />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {Math.round(percentage)}% funded
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Button className="w-full rounded-full" size="lg">
                  <Heart className="mr-2 h-4 w-4" />
                  Donate Now
                </Button>
                <Button variant="outline" className="w-full rounded-full" size="lg">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
