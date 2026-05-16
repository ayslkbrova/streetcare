"use client"

import { use } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  MapPin,
  Clock,
  ArrowLeft,
  Share2,
  User,
  Phone,
  MessageCircle,
} from "lucide-react"

const pets: Record<string, {
  id: number
  name: string
  species: string
  status: string
  location: string
  image: string
  contact: string
  time: string
  description: string
  reportedBy: string
  details: string
  lastSeenDate: string
  color: string
  age: string
}> = {
  "1": {
    id: 1,
    name: "Buddy",
    species: "Dog - Golden Retriever",
    status: "Lost",
    location: "Central Park, Manhattan",
    image: "/images/lost-1.jpg",
    contact: "+1 (555) 123-4567",
    time: "3 hours ago",
    description: "Friendly golden retriever, wearing a blue collar with tags. Last seen near Bethesda Fountain.",
    reportedBy: "Michael T.",
    details:
      "Buddy went missing during our afternoon walk in Central Park. He got spooked by a loud noise near Bethesda Fountain and ran off. He is very friendly and approachable, wearing a blue collar with name and phone number tags. He responds to his name and the command 'come here boy'. If you see him, please approach slowly as he may be scared. He weighs about 70 lbs and has a distinctive lighter patch on his chest.",
    lastSeenDate: "March 15, 2026 at 2:30 PM",
    color: "Golden",
    age: "3 years",
  },
  "2": {
    id: 2,
    name: "Mochi",
    species: "Cat - Siamese",
    status: "Found",
    location: "Williamsburg, Brooklyn",
    image: "/images/lost-2.jpg",
    contact: "+1 (555) 987-6543",
    time: "6 hours ago",
    description: "Found a siamese cat near McCarren Park. Very gentle, no collar. Currently being cared for.",
    reportedBy: "Anna L.",
    details:
      "I found this beautiful siamese cat wandering near McCarren Park in Williamsburg. She is very gentle and well-behaved, which makes me think she belongs to someone. She has no collar or visible identification. I've taken her to a local vet who confirmed she has no microchip. She's currently staying at my apartment where she is safe, fed, and comfortable. If you recognize this cat or know who she belongs to, please contact me.",
    lastSeenDate: "March 15, 2026 at 11:00 AM",
    color: "Cream/Brown points",
    age: "~2 years (estimated)",
  },
  "3": {
    id: 3,
    name: "Charlie",
    species: "Dog - Beagle",
    status: "Lost",
    location: "East Village, Manhattan",
    image: "/images/lost-3.jpg",
    contact: "+1 (555) 456-7890",
    time: "1 day ago",
    description: "Small beagle puppy, brown and white. Very shy. Last seen on 2nd Avenue near Tompkins Square Park.",
    reportedBy: "David W.",
    details:
      "Charlie is a small beagle puppy who escaped through an open gate in our backyard on 2nd Avenue. He was last seen heading towards Tompkins Square Park. Charlie is very shy around strangers and may run if approached too quickly. He is brown and white with a red harness (no leash attached). He is up to date on all vaccinations. Please do not chase him if you spot him — instead, sit down quietly and offer a treat if you have one. Call me immediately if you see him anywhere in the East Village area.",
    lastSeenDate: "March 14, 2026 at 5:00 PM",
    color: "Brown and White",
    age: "8 months",
  },
}

export default function PetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const pet = pets[id]

  if (!pet) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-lg text-muted-foreground">Pet not found.</p>
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/dashboard/lost-found">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Lost & Found
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground" asChild>
          <Link href="/dashboard/lost-found">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Lost & Found
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column - Image and details */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
            <Image
              src={pet.image}
              alt={`Photo of ${pet.name}`}
              fill
              className="object-cover"
            />
            <Badge
              className={`absolute left-4 top-4 rounded-full text-xs border-transparent ${
                pet.status === "Lost"
                  ? "bg-destructive text-white"
                  : "bg-accent text-accent-foreground"
              }`}
            >
              {pet.status}
            </Badge>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
              {pet.name}
            </h1>
            <p className="mt-1 text-base text-muted-foreground">{pet.species}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {pet.location}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {pet.time}
            </div>
            <div className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              Reported by {pet.reportedBy}
            </div>
          </div>

          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 text-base font-semibold text-foreground">Details</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {pet.details}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-4 text-base font-semibold text-foreground">Pet Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Species / Breed</p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">{pet.species}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Color</p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">{pet.color}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Age</p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">{pet.age}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {pet.status === "Lost" ? "Last Seen" : "Found On"}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">{pet.lastSeenDate}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column - Contact card */}
        <div className="flex flex-col gap-4">
          <Card className="sticky top-24 border-border/60">
            <CardContent className="flex flex-col gap-5 p-5">
              <div>
                <h2 className="text-base font-semibold text-foreground">Contact</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {pet.status === "Lost"
                    ? "If you've seen this pet, please reach out"
                    : "If this is your pet, please contact the finder"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{pet.reportedBy}</p>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    {pet.contact}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button className="w-full rounded-full" size="lg">
                  <Phone className="mr-2 h-4 w-4" />
                  Call Now
                </Button>
                <Button variant="outline" className="w-full rounded-full" size="lg">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Send Message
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
