import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Calendar, MessageCircle } from "lucide-react"

const pets = [
  {
    id: 1,
    name: "Buddy",
    image: "/images/lost-1.jpg",
    status: "Lost",
    breed: "Golden Retriever",
    location: "Central Park, Manhattan",
    date: "Feb 22, 2026",
    description: "Friendly, wearing a red collar with tag. Last seen near the east entrance.",
  },
  {
    id: 2,
    name: "Whiskers",
    image: "/images/lost-2.jpg",
    status: "Found",
    breed: "Siamese Cat",
    location: "Williamsburg, Brooklyn",
    date: "Feb 24, 2026",
    description: "Found near a coffee shop on Bedford Ave. Very calm and well-groomed.",
  },
  {
    id: 3,
    name: "Charlie",
    image: "/images/lost-3.jpg",
    status: "Lost",
    breed: "Beagle Mix",
    location: "Astoria, Queens",
    date: "Feb 26, 2026",
    description: "Small puppy, brown and white. Very timid. Last seen near Astoria Park.",
  },
]

export function LostFoundSection() {
  return (
    <section id="lost-found" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center text-center">
          <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5 text-sm border border-border">
            Lost & Found
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground font-serif md:text-4xl text-balance">
            Reunite pets with their families
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            Browse recent lost and found reports in your area. Help bring pets home by spreading the word.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {pets.map((pet) => (
            <Card key={pet.id} className="overflow-hidden border-border/60 shadow-sm transition-shadow hover:shadow-md">
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={pet.image}
                  alt={`${pet.status} pet - ${pet.name}, a ${pet.breed}`}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
                <Badge
                  className={`absolute left-3 top-3 rounded-full border-0 ${
                    pet.status === "Lost"
                      ? "bg-destructive text-destructive-foreground"
                      : "bg-accent text-accent-foreground"
                  }`}
                >
                  {pet.status}
                </Badge>
              </div>
              <CardContent className="flex flex-col gap-3 p-6">
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground">{pet.name}</h3>
                  <p className="text-sm text-muted-foreground">{pet.breed}</p>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">{pet.description}</p>

                <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{pet.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{pet.date}</span>
                  </div>
                </div>

                <Button variant="outline" className="mt-1 rounded-full">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Contact Owner
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
