import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Heart } from "lucide-react"

export function Footer() {
  const t = useTranslations("footer.sharedComponents.landing")
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Heart className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground font-serif">StreetCare</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-foreground">{t("platform")}</h4>
            <Link href="#map" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("shelterMap")}</Link>
            <Link href="#donate" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("donate")}</Link>
            <Link href="#lost-found" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("lostFound")}</Link>
            <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("dashboard")}</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-foreground">{t("company")}</h4>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("about")}</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("blog")}</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("careers")}</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("contact")}</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-foreground">{t("legal")}</h4>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("privacy")}</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("terms")}</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("cookies")}</Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            {t("copyright")}
          </p>
          <p className="text-sm text-muted-foreground">
            {t("madeWithCare")}
          </p>
        </div>
      </div>
    </footer>
  )
}
