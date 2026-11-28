"use client"

import type { ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import type { ContentLanguage } from "@/lib/content-language"
import { toContentLanguage } from "@/lib/content-language"

export function ContentLanguageText({
  language,
  children,
  className,
  showBadge = true,
}: {
  language?: ContentLanguage | null
  children: ReactNode
  className?: string
  showBadge?: boolean
}) {
  const locale = useLocale()
  const t = useTranslations("contentLanguage")
  const contentLanguage = toContentLanguage(language ?? "az")

  return (
    <div className={className}>
      <div lang={contentLanguage}>{children}</div>
      {showBadge && contentLanguage !== locale && (
        <Badge variant="outline" className="mt-1 rounded-full text-[10px] font-normal text-muted-foreground">
          {t(contentLanguage)}
        </Badge>
      )}
    </div>
  )
}
