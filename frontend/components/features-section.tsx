import { useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import { MapPin, Heart, Search, Users, Shield, Clock } from "lucide-react"

const features = [
  { icon: MapPin, key: "shelterMap" },
  { icon: Heart, key: "donations" },
  { icon: Search, key: "lostFound" },
  { icon: Users, key: "community" },
  { icon: Shield, key: "verifiedShelters" },
  { icon: Clock, key: "updates" },
]

export function FeaturesSection() {
  const t = useTranslations("features.sharedComponents.landing")
  return (
    <section className="bg-secondary/40 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center text-center">
          <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5 text-sm border border-border">
            {t("badge")}
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground font-serif md:text-4xl text-balance">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            {t("description")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.key}
                className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-8 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">{t(`items.${feature.key}.title`)}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{t(`items.${feature.key}.description`)}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
