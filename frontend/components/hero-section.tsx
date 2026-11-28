import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { useFormatMoney } from "@/lib/format-money"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Heart, MapPin, Users } from "lucide-react"

export function HeroSection() {
  const formatMoney = useFormatMoney()
  const t = useTranslations("hero.sharedComponents.landing")
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 pb-20 pt-16 md:pb-28 md:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-8">
            <Badge variant="secondary" className="w-fit rounded-full px-4 py-1.5 text-sm font-medium border border-border">
              {t("badge")}
            </Badge>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground font-serif md:text-5xl lg:text-6xl text-balance">
              {t("titlePrefix")}
              <span className="text-primary"> {t("titleAccent")}</span>
            </h1>

            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
              {t("description")}
            </p>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Button asChild size="lg" className="rounded-full text-base px-8 h-12">
                <Link href="/register">
                  {t("supportNow")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full text-base px-8 h-12">
                <Link href="#map">
                  {t("exploreMap")}
                  <MapPin className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="flex items-center gap-8 pt-4">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-foreground font-serif">12K+</span>
                <span className="text-sm text-muted-foreground">{t("animalsHelped")}</span>
              </div>
              <div className="h-10 w-px bg-border" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-foreground font-serif">850+</span>
                <span className="text-sm text-muted-foreground">{t("activeShelters")}</span>
              </div>
              <div className="h-10 w-px bg-border" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-foreground font-serif">
                  {formatMoney(2_400_000, true)}
                </span>
                <span className="text-sm text-muted-foreground">{t("fundsRaised")}</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image
                src="/images/hero-animal.jpg"
                alt={t("heroImageAlt")}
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
                <p className="text-sm font-semibold text-card-foreground">{t("donations", { count: 342 })}</p>
                <p className="text-xs text-muted-foreground">{t("thisWeek")}</p>
              </div>
            </div>

            <div className="absolute -right-4 top-8 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg md:-right-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20">
                <Users className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-semibold text-card-foreground">{t("volunteers", { count: 5200 })}</p>
                <p className="text-xs text-muted-foreground">{t("activeThisMonth")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
