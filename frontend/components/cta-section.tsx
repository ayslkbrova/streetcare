import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function CTASection() {
  const t = useTranslations("cta.sharedComponents.landing")
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center md:px-16 md:py-20">
          {/* Decorative circles */}
          <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-primary-foreground/5" />
          <div className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-primary-foreground/5" />

          <div className="relative z-10 flex flex-col items-center gap-6">
            <h2 className="text-3xl font-bold tracking-tight text-primary-foreground font-serif md:text-4xl lg:text-5xl text-balance">
              {t("title")}
            </h2>
            <p className="max-w-lg text-lg text-primary-foreground/80 leading-relaxed">
              {t("description")}
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="rounded-full text-base px-8 h-12"
              >
                <Link href="/register">
                  {t("getStarted")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full text-base px-8 h-12 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground bg-transparent"
              >
                <Link href="#donate">
                  {t("browseCampaigns")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
