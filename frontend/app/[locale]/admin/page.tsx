"use client"

import { useCallback, useEffect, useState } from "react"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { Clock, HeartHandshake, Home, PawPrint, Users, type LucideIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { adminService, type AdminStats } from "@/lib/api/admin"
import { AdminError, AdminHeading, AdminLoading } from "./components"

export default function AdminHomePage() {
  const t = useTranslations("common.admin")
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    const response = await adminService.getStats()
    if (response.data) setStats(response.data)
    else setError(true)
    setLoading(false)
  }, [])

  useEffect(() => { void load() }, [load])

  const cards: { title: string; value: number; detail: string; icon: LucideIcon; href?: string }[] = stats ? [
    { title: t("stats.users"), value: stats.users, detail: `${stats.blockedUsers} ${t("stats.blockedUsers").toLowerCase()}`, icon: Users },
    { title: t("stats.injuredActive"), value: stats.injured.active, detail: t("stats.injured"), icon: PawPrint },
    { title: t("stats.injuredResolved"), value: stats.injured.resolved, detail: t("stats.injured"), icon: PawPrint },
    { title: t("stats.lostFoundOpen"), value: stats.lostFound.open, detail: t("stats.lostFound"), icon: HeartHandshake },
    { title: t("stats.lostFoundResolved"), value: stats.lostFound.resolved, detail: t("stats.lostFound"), icon: HeartHandshake },
    { title: t("stats.pending"), value: stats.shelters.pending, detail: t("stats.pendingShortcut"), icon: Home, href: "/admin/shelters" },
    { title: t("stats.approved"), value: stats.shelters.approved, detail: t("stats.shelters"), icon: Home },
    { title: t("stats.rejected"), value: stats.shelters.rejected, detail: t("stats.shelters"), icon: Home },
    { title: t("stats.posts"), value: stats.posts, detail: t("stats.posts"), icon: HeartHandshake },
    { title: t("stats.newItems"), value: stats.newItemsLast7Days, detail: t("stats.newItemsDetail"), icon: Clock },
  ] : []

  return (
    <div className="flex flex-col gap-6">
      <AdminHeading title={t("title")} description={t("subtitle")} />
      {error ? <AdminError onRetry={() => void load()} /> : loading ? <AdminLoading rows={4} /> : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ title, value, detail, icon: Icon, href }, index) => {
              const content = (
                <Card className="h-full border-border/60 transition-colors hover:border-primary/40">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{title}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{value}</div>
                    <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                  </CardContent>
                </Card>
              )
              return href
                ? <Link key={`${title}-${index}`} href={href} className="block">{content}</Link>
                : <div key={`${title}-${index}`}>{content}</div>
            })}
          </div>
        </>
      ) : null}
    </div>
  )
}
