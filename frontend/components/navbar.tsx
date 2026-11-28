"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Heart, Menu, X } from "lucide-react"
import { LanguageSwitcher } from "@/components/language-switcher"

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const t = useTranslations("nav.sharedComponents.navbar")

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Heart className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground font-serif">
            StreetCare
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="#map" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            {t("map")}
          </Link>
          <Link href="#donate" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            {t("donate")}
          </Link>
          <Link href="#lost-found" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            {t("lostFound")}
          </Link>
          <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            {t("login")}
          </Link>
          <Button asChild size="lg" className="rounded-full">
            <Link href="/register">{t("getStarted")}</Link>
          </Button>
          <LanguageSwitcher />
        </div>

        <button
          className="flex items-center justify-center md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <Link href="#map" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              {t("map")}
            </Link>
            <Link href="#donate" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              {t("donate")}
            </Link>
            <Link href="#lost-found" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              {t("lostFound")}
            </Link>
            <Link href="/login" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              {t("login")}
            </Link>
            <Button asChild className="rounded-full">
              <Link href="/register">{t("getStarted")}</Link>
            </Button>
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  )
}
