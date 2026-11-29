"use client"

import { useCallback, useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { translateApiError } from "@/lib/translate-api-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { adminService, type AdminShelter } from "@/lib/api/admin"
import { StaticLocationMap } from "@/components/map/static-location-map"
import { AdminError, AdminFilterTabs, AdminHeading, AdminLoading, AdminPager } from "../components"

const LIMIT = 20
type ShelterStatus = AdminShelter["status"]

export default function AdminSheltersPage() {
  const t = useTranslations("common.admin")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const [status, setStatus] = useState<ShelterStatus>("pending")
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<AdminShelter[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [rejectId, setRejectId] = useState<number | null>(null)
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    const response = await adminService.getShelters(status, page, LIMIT)
    if (response.data) {
      setItems(response.data.items)
      setTotal(response.data.total)
    } else setError(true)
    setLoading(false)
  }, [page, status])

  useEffect(() => { void load() }, [load])

  async function approve(id: number) {
    setSaving(true)
    setActionError("")
    const response = await adminService.updateShelterStatus(id, "approved")
    if (response.error) setActionError(translateApiError(response.error, te))
    else await load()
    setSaving(false)
  }

  async function reject() {
    if (rejectId === null || !reason.trim() || saving) return
    setSaving(true)
    setActionError("")
    const response = await adminService.updateShelterStatus(rejectId, "rejected", reason.trim())
    if (response.error) setActionError(translateApiError(response.error, te))
    else {
      setRejectId(null)
      setReason("")
      await load()
    }
    setSaving(false)
  }

  const tabs = (["pending", "approved", "rejected"] as const).map((key) => ({ key, label: t(`tabs.${key}`) }))

  return (
    <div className="flex flex-col gap-6">
      <AdminHeading title={t("shelters")} />
      <AdminFilterTabs items={tabs} active={status} onChange={(key) => { setStatus(key as ShelterStatus); setPage(1); setExpanded(null) }} />
      <Card className="border-border/60"><CardContent className="p-0">
        {error ? <div className="p-5"><AdminError onRetry={() => void load()} /></div> : loading ? <div className="p-5"><AdminLoading /></div> : items.length === 0 ? <div className="p-5"><div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">{t("empty")}</div></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>{["titleColumn", "type", "address", "author", "date", "status", "actions"].map((key) => <th key={key} className="px-4 py-3 font-medium">{t(key)}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td colSpan={7} className="p-0">
                      <div className="grid min-w-[760px] grid-cols-[1.4fr_.8fr_1.5fr_1fr_.8fr_.8fr_1.3fr] items-center gap-2 px-4 py-3">
                        <strong className="truncate font-medium">{item.title}</strong>
                        <span>{enums(`shelterType.${item.type}`)}</span>
                        <span className="truncate">{item.address}</span>
                        <span className="truncate" title={item.email}>{item.author}</span>
                        <time dateTime={item.createdAt}>{new Date(item.createdAt).toISOString().slice(0, 10)}</time>
                        <Badge variant={item.status === "approved" ? "default" : "outline"}>{enums(`status.${item.status}`)}</Badge>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => setExpanded(expanded === item.id ? null : item.id)}>{t(expanded === item.id ? "hideMap" : "expandMap")}</Button>
                          {status === "pending" && <Button size="sm" disabled={saving} onClick={() => void approve(item.id)}>{t("approve")}</Button>}
                          {status === "pending" && <Button size="sm" variant="destructive" disabled={saving} onClick={() => { setRejectId(item.id); setActionError("") }}>{t("reject")}</Button>}
                        </div>
                      </div>
                      {expanded === item.id && (
                        <div className="border-t border-border bg-muted/20 p-4">
                          {item.latitude !== null && item.longitude !== null ? <div className="max-w-md"><StaticLocationMap latitude={item.latitude} longitude={item.longitude} type="shelter" status={item.status} /></div> : <p className="text-sm text-muted-foreground">{item.address}</p>}
                          {item.rejectionReason && <p className="mt-2 text-sm text-destructive">{item.rejectionReason}</p>}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!error && <div className="px-4 pb-4"><AdminPager page={page} limit={LIMIT} total={total} onChange={setPage} /></div>}
      </CardContent></Card>
      {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
      {rejectId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="presentation">
          <div className="w-full max-w-md space-y-4 rounded-xl border bg-background p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="reject-heading">
            <h2 id="reject-heading" className="text-lg font-semibold">{t("rejectShelterTitle")}</h2>
            <label className="block space-y-2 text-sm"><span>{t("reason")}</span><Textarea value={reason} onChange={(event) => setReason(event.target.value)} maxLength={2000} required placeholder={t("reasonPlaceholder")} /></label>
            {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setRejectId(null); setReason("") }}>{t("cancel")}</Button>
              <Button variant="destructive" disabled={!reason.trim() || saving} onClick={() => void reject()}>{t("confirm")}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
