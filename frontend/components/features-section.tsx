import { Badge } from "@/components/ui/badge"
import { MapPin, Heart, Search, Users, Shield, Clock } from "lucide-react"

const features = [
  {
    icon: MapPin,
    title: "Interactive Shelter Map",
    description: "Find nearby shelters and feeding stations with real-time data and directions.",
  },
  {
    icon: Heart,
    title: "Direct Donations",
    description: "100% of your donation goes to medical care, food, and shelter for animals in need.",
  },
  {
    icon: Search,
    title: "Lost & Found Network",
    description: "Report and search for lost pets across a connected network of animal lovers.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Join thousands of volunteers creating a safer environment for street animals.",
  },
  {
    icon: Shield,
    title: "Verified Shelters",
    description: "Every shelter and rescue center on our platform is vetted and verified.",
  },
  {
    icon: Clock,
    title: "Real-Time Updates",
    description: "Get instant notifications about animals in your area that need urgent help.",
  },
]

export function FeaturesSection() {
  return (
    <section className="bg-secondary/40 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center text-center">
          <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5 text-sm border border-border">
            How It Works
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground font-serif md:text-4xl text-balance">
            Everything you need to make a difference
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            StreetCare provides the tools and community to ensure no street animal is left behind.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-8 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
