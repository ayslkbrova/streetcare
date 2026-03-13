import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart } from "lucide-react"

const animals = [
  {
    id: 1,
    name: "Luna",
    image: "/images/animal-1.jpg",
    description: "Luna was found with an injured paw and needs surgery to walk again. Help us give her a second chance at life.",
    raised: 1840,
    goal: 2500,
    donors: 142,
    urgent: true,
  },
  {
    id: 2,
    name: "Rocky",
    image: "/images/animal-2.jpg",
    description: "Rocky is a young puppy rescued from a busy intersection. He needs vaccinations and a safe place to recover.",
    raised: 920,
    goal: 1500,
    donors: 67,
    urgent: false,
  },
  {
    id: 3,
    name: "Misty",
    image: "/images/animal-3.jpg",
    description: "Misty was abandoned and is severely malnourished. She needs ongoing medical care and proper nutrition.",
    raised: 3200,
    goal: 4000,
    donors: 215,
    urgent: true,
  },
]

export function DonationSection() {
  return (
    <section id="donate" className="bg-secondary/40 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center text-center">
          <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5 text-sm border border-border">
            Make a Difference
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground font-serif md:text-4xl text-balance">
            Help animals in need of urgent care
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            Every donation goes directly toward medical treatment, food, and shelter for injured street animals.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {animals.map((animal) => {
            const percentage = Math.round((animal.raised / animal.goal) * 100)
            return (
              <Card key={animal.id} className="overflow-hidden border-border/60 shadow-sm transition-shadow hover:shadow-md">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={animal.image}
                    alt={`${animal.name} - a street animal in need of care`}
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {animal.urgent && (
                    <Badge className="absolute left-3 top-3 rounded-full bg-destructive text-destructive-foreground border-0">
                      Urgent
                    </Badge>
                  )}
                </div>
                <CardContent className="flex flex-col gap-4 p-6">
                  <div>
                    <h3 className="text-lg font-semibold text-card-foreground">{animal.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {animal.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-foreground">
                        ${animal.raised.toLocaleString()}
                      </span>
                      <span className="text-muted-foreground">
                        of ${animal.goal.toLocaleString()} goal
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2.5" />
                    <p className="text-xs text-muted-foreground">
                      {animal.donors} donors &middot; {percentage}% funded
                    </p>
                  </div>

                  <Button className="mt-1 rounded-full">
                    <Heart className="mr-2 h-4 w-4" />
                    Donate Now
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
