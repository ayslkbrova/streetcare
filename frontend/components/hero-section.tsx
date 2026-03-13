import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Heart, MapPin, Users } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 pb-20 pt-16 md:pb-28 md:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-8">
            <Badge variant="secondary" className="w-fit rounded-full px-4 py-1.5 text-sm font-medium border border-border">
              Backed by 200+ communities worldwide
            </Badge>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground font-serif md:text-5xl lg:text-6xl text-balance">
              Every street animal
              <span className="text-primary"> deserves care</span>
            </h1>

            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
              StreetCare connects compassionate people with street animals in need. Locate shelters, fund treatments, and reunite lost pets with their families.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Button asChild size="lg" className="rounded-full text-base px-8 h-12">
                <Link href="/register">
                  Support Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full text-base px-8 h-12">
                <Link href="#map">
                  Explore Map
                  <MapPin className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="flex items-center gap-8 pt-4">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-foreground font-serif">12K+</span>
                <span className="text-sm text-muted-foreground">Animals helped</span>
              </div>
              <div className="h-10 w-px bg-border" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-foreground font-serif">850+</span>
                <span className="text-sm text-muted-foreground">Active shelters</span>
              </div>
              <div className="h-10 w-px bg-border" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-foreground font-serif">$2.4M</span>
                <span className="text-sm text-muted-foreground">Funds raised</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image
                src="/images/hero-animal.jpg"
                alt="Volunteer holding a rescued street puppy in warm sunlight"
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-4 -left-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg md:-left-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Heart className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-card-foreground">342 donations</p>
                <p className="text-xs text-muted-foreground">this week alone</p>
              </div>
            </div>

            <div className="absolute -right-4 top-8 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg md:-right-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20">
                <Users className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-semibold text-card-foreground">5.2K volunteers</p>
                <p className="text-xs text-muted-foreground">active this month</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
