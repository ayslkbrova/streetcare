"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function AdminHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
  )
}

export function AdminTabs({ items }: { items: { key: string; label: string; href: string }[] }) {
  const pathname = usePathname()
  return (
    <div className="flex flex-wrap gap-2 border-b border-border pb-3">
      {items.map((item) => {
        const active = pathname === item.href
        return (
          <Button key={item.key} variant={active ? "default" : "outline"} size="sm" className="rounded-full" asChild>
            <Link href={item.href}>{item.label}</Link>
          </Button>
        )
      })}
    </div>
  )
}

export function AdminFilterTabs({
  items,
  active,
  onChange,
}: {
  items: { key: string; label: string }[]
  active: string
  onChange: (key: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Button key={item.key} variant={active === item.key ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => onChange(item.key)}>
          {item.label}
        </Button>
      ))}
    </div>
  )
}

export function AdminError({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("common.admin")
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/20 p-8 text-center">
      <p role="alert" className="text-sm text-destructive">{t("loadError")}</p>
      <Button variant="outline" onClick={onRetry}>{t("tryAgain")}</Button>
    </div>
  )
}

export function AdminLoading({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-lg border border-border/60 p-4">
          <Skeleton className="h-9 w-9 rounded-md" />
          <div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/3" /></div>
          <Skeleton className="h-7 w-20 rounded-full" />
        </div>
      ))}
    </div>
  )
}

export function AdminEmpty({ children }: { children?: ReactNode }) {
  const t = useTranslations("common.admin")
  return <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">{children ?? t("empty")}</div>
}

export function AdminPager({
  page,
  limit,
  total,
  onChange,
}: {
  page: number
  limit: number
  total: number
  onChange: (page: number) => void
}) {
  const t = useTranslations("common.admin")
  const pages = Math.max(1, Math.ceil(total / limit))
  if (pages <= 1) return null
  return (
    <div className="flex items-center justify-between gap-3 pt-4">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>{t("previous")}</Button>
      <span className="text-xs text-muted-foreground">{t("page", { page, pages })}</span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>{t("next")}</Button>
    </div>
  )
}
