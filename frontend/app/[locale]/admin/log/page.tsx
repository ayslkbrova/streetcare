"use client"

import { useCallback, useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { adminService, type AdminAction } from "@/lib/api/admin"
import { AdminEmpty, AdminError, AdminHeading, AdminLoading, AdminPager } from "../components"

const LIMIT = 20

function LocalTime({ value, locale }: { value: string; locale: string }) {
  const [timeZone, setTimeZone] = useState<string>()

  useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
  }, [])

  const date = new Date(value)
  const azDate = [
    String(date.getDate()).padStart(2, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    date.getFullYear(),
  ].join(".")
  const azTime = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`

  return (
    <time dateTime={value}>
      {timeZone
        ? locale === "az"
          ? `${azDate}, ${azTime}`
          : new Intl.DateTimeFormat(locale, {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone,
            }).format(date)
        : ""}
    </time>
  )
}

function ActionDetails({ item }: { item: AdminAction }) {
  const t = useTranslations("common.admin")
  const enums = useTranslations("enums")
  const details = item.details
  if (!details) return <span>—</span>

  const lines: string[] = []
  if (item.action === "update_user") {
    if (typeof details.isBlocked === "boolean") {
      lines.push(t(details.isBlocked ? "auditDetails.blocked" : "auditDetails.unblocked"))
    }
    if (details.role === "admin" || details.role === "user") {
      lines.push(`${t("auditDetails.role")}: ${t(details.role)}`)
    }
  }
  if (item.action === "update_status" && (details.status === "approved" || details.status === "rejected")) {
    lines.push(`${t("auditDetails.status")}: ${enums(`status.${details.status}`)}`)
  }
  if (typeof details.reason === "string" && details.reason.trim()) {
    lines.push(`${t("auditDetails.reason")}: ${details.reason}`)
  }

  return lines.length ? <ul className="space-y-1">{lines.map((line, index) => <li key={`${index}-${line}`}>{line}</li>)}</ul> : <span>—</span>
}

function targetHref(action: AdminAction) {
  if (action.targetType === "shelter") return `/dashboard/shelters/${action.targetId}`
  if (action.targetType === "injured") return `/dashboard/injured/${action.targetId}`
  if (action.targetType === "lostFound") return `/dashboard/lost-found/${action.targetId}`
  if (action.targetType === "post") return `/dashboard/my-posts/${action.targetId}`
  return "/admin/users"
}

export default function AdminLogPage() {
  const t = useTranslations("common.admin")
  const locale = useLocale()
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<AdminAction[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    const response = await adminService.getActions(page, LIMIT)
    if (response.data) {
      setItems(response.data.items)
      setTotal(response.data.total)
    } else setError(true)
    setLoading(false)
  }, [page])

  useEffect(() => { void load() }, [load])

  function actionLabel(action: string) {
    if (action === "update_status" || action === "delete" || action === "update_user") {
      return t(`actionNames.${action}`)
    }
    return action
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminHeading title={t("log")} />
      <Card className="border-border/60"><CardContent className="p-0">
        {error ? <div className="p-5"><AdminError onRetry={() => void load()} /></div> : loading ? <div className="p-5"><AdminLoading /></div> : items.length === 0 ? <div className="p-5"><AdminEmpty>{t("actionsEmpty")}</AdminEmpty></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>{["admin", "actions", "target", "details", "time"].map((key) => <th key={key} className="px-4 py-3 font-medium">{t(key)}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">{item.adminName ?? "—"}</td>
                    <td className="px-4 py-3">{actionLabel(item.action)}</td>
                    <td className="px-4 py-3">
                      {item.action === "delete"
                        ? <span>{t(`targetNames.${item.targetType}`)} #{item.targetId} ({t("deletedTarget")})</span>
                        : <Button variant="link" className="h-auto p-0" asChild><Link href={targetHref(item)}>{t(`targetNames.${item.targetType}`)} #{item.targetId}</Link></Button>}
                    </td>
                    <td className="max-w-sm px-4 py-3 text-xs text-muted-foreground"><ActionDetails item={item} /></td>
                    <td className="px-4 py-3"><LocalTime value={item.createdAt} locale={locale} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!error && <div className="px-4 pb-4"><AdminPager page={page} limit={LIMIT} total={total} onChange={setPage} /></div>}
      </CardContent></Card>
    </div>
  )
}
