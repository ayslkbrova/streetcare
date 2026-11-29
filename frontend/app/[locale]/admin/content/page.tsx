"use client"

import Image from "next/image"
import { useCallback, useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { translateApiError } from "@/lib/translate-api-error"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { adminService, type AdminContent } from "@/lib/api/admin"
import { AdminError, AdminFilterTabs, AdminHeading, AdminLoading, AdminPager } from "../components"

const LIMIT = 20
const TYPES: AdminContent["type"][] = ["injured", "lostFound", "post", "shelter"]

export default function AdminContentPage() {
  const t = useTranslations("common.admin")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const [type, setType] = useState<AdminContent["type"]>("injured")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<AdminContent[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [selected, setSelected] = useState<AdminContent | null>(null)
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    const response = await adminService.getContent(type, search, page, LIMIT)
    if (response.data) {
      setItems(response.data.items)
      setTotal(response.data.total)
    } else setError(true)
    setLoading(false)
  }, [page, search, type])

  useEffect(() => { void load() }, [load])

  async function remove() {
    if (!selected || !reason.trim() || saving) return
    setSaving(true)
    setActionError("")
    const response = await adminService.deleteContent(selected.type, selected.id, reason.trim())
    if (response.error) setActionError(translateApiError(response.error, te))
    else {
      setSelected(null)
      setReason("")
      await load()
    }
    setSaving(false)
  }

  const tabs = TYPES.map((key) => ({ key, label: t(`tabs.${key}`) }))
  const statusLabel = (status: string) => enums.has(`status.${status}`) ? enums(`status.${status}`) : status

  return (
    <div className="flex flex-col gap-6">
      <AdminHeading title={t("content")} />
      <AdminFilterTabs items={tabs} active={type} onChange={(key) => { setType(key as AdminContent["type"]); setPage(1) }} />
      <Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder={t("searchPlaceholder")} aria-label={t("search")} className="max-w-md" />
      <Card className="border-border/60"><CardContent className="p-0">
        {error ? <div className="p-5"><AdminError onRetry={() => void load()} /></div> : loading ? <div className="p-5"><AdminLoading /></div> : items.length === 0 ? <div className="p-5"><div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">{t("empty")}</div></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>{["titleColumn", "author", "date", "status", "actions"].map((key) => <th key={key} className="px-4 py-3 font-medium">{t(key)}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={`${item.type}-${item.id}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? <Image src={item.imageUrl} alt="" width={48} height={48} unoptimized className="h-12 w-12 rounded-md object-cover" /> : <div className="h-12 w-12 rounded-md bg-muted" />}
                        <div className="min-w-0"><p className="max-w-sm truncate font-medium">{item.title}</p>{item.location && <p className="max-w-sm truncate text-xs text-muted-foreground">{item.location}</p>}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><p>{item.author}</p><p className="text-xs text-muted-foreground">{item.email}</p></td>
                    <td className="px-4 py-3"><time dateTime={item.createdAt}>{new Date(item.createdAt).toISOString().slice(0, 10)}</time></td>
                    <td className="px-4 py-3"><Badge variant={item.status === "active" || item.status === "approved" || item.status === "found" ? "default" : "outline"}>{statusLabel(item.status)}</Badge></td>
                    <td className="px-4 py-3"><div className="flex gap-2"><Button variant="outline" size="sm" asChild><Link href={item.href}>{t("open")}</Link></Button><Button variant="destructive" size="sm" onClick={() => { setSelected(item); setActionError("") }}>{t("delete")}</Button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!error && <div className="px-4 pb-4"><AdminPager page={page} limit={LIMIT} total={total} onChange={setPage} /></div>}
      </CardContent></Card>
      {actionError && !selected && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="presentation">
          <div className="w-full max-w-md space-y-4 rounded-xl border bg-background p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="delete-heading">
            <h2 id="delete-heading" className="text-lg font-semibold">{t("deleteTitle")}</h2>
            <p className="text-sm text-muted-foreground">{t("deletePrompt")}</p>
            <label className="block space-y-2 text-sm"><span>{t("reason")}</span><Textarea value={reason} onChange={(event) => setReason(event.target.value)} maxLength={2000} required placeholder={t("reasonPlaceholder")} /></label>
            {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setSelected(null); setReason("") }}>{t("cancel")}</Button>
              <Button variant="destructive" disabled={!reason.trim() || saving} onClick={() => void remove()}>{t("confirm")}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
