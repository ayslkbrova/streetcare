"use client"

import { useEffect, useState } from "react"
import { Languages } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { routing } from "@/i18n/routing"
import { usePathname, useRouter } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function LanguageSwitcher() {
  const [mounted, setMounted] = useState(false)
  const t = useTranslations("common.sharedComponents.languageSwitcher")
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  function changeLocale(nextLocale: (typeof routing.locales)[number]) {
    if (nextLocale === locale) return
    const locationSuffix =
      typeof window === "undefined"
        ? ""
        : `${window.location.search}${window.location.hash}`
    router.replace(`${pathname}${locationSuffix}`, { locale: nextLocale })
  }

  const triggerButton = (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t("selectLanguage")}
      title={t("selectLanguage")}
      disabled={!mounted}
    >
      <Languages className="h-5 w-5" aria-hidden="true" />
    </Button>
  )

  if (!mounted) return triggerButton

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {triggerButton}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {routing.locales.map((option) => (
          <DropdownMenuItem
            key={option}
            aria-current={option === locale ? "true" : undefined}
            onSelect={() => changeLocale(option)}
          >
            {option.toUpperCase()}
            {option === locale && (
              <span className="sr-only"> ({t("currentLanguage")})</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
