"use client"

import { useCallback, useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { translateApiError } from "@/lib/translate-api-error"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { adminService, type AdminUser } from "@/lib/api/admin"
import { useCurrentUser } from "@/hooks/use-current-user"
import { AdminError, AdminHeading, AdminLoading, AdminPager } from "../components"

const LIMIT = 20
type UserChange = { user: AdminUser; patch: { role?: "user" | "admin"; isBlocked?: boolean }; label: string }

export default function AdminUsersPage() {
  const t = useTranslations("common.admin")
  const te = useTranslations("errors")
  const { user: currentUser } = useCurrentUser()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [selected, setSelected] = useState<UserChange | null>(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    const response = await adminService.getUsers(search, page, LIMIT)
    if (response.data) {
      setItems(response.data.items)
      setTotal(response.data.total)
    } else setError(true)
    setLoading(false)
  }, [page, search])

  useEffect(() => { void load() }, [load])

  async function applyChange() {
    if (!selected || saving) return
    setSaving(true)
    setActionError("")
    const response = await adminService.updateUser(selected.user.id, selected.patch)
    if (response.error) setActionError(translateApiError(response.error, te))
    else {
      setSelected(null)
      await load()
    }
    setSaving(false)
  }

  function choose(user: AdminUser, patch: UserChange["patch"], label: string) {
    setSelected({ user, patch, label })
    setActionError("")
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminHeading title={t("users")} />
      <Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder={t("usersSearchPlaceholder")} aria-label={t("search")} className="max-w-md" />
      <Card className="border-border/60"><CardContent className="p-0">
        {error ? <div className="p-5"><AdminError onRetry={() => void load()} /></div> : loading ? <div className="p-5"><AdminLoading /></div> : items.length === 0 ? <div className="p-5"><div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">{t("empty")}</div></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>{["userColumn", "role", "status", "listingsCount", "date", "actions"].map((key) => <th key={key} className="px-4 py-3 font-medium">{t(key)}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => {
                  const isSelf = String(item.id) === String(currentUser?.id)
                  return (
                    <tr key={item.id}>
                      <td className="px-4 py-3"><p className="font-medium">{item.name}</p><p className="text-xs text-muted-foreground">{item.email}</p></td>
                      <td className="px-4 py-3"><Badge variant={item.role === "admin" ? "default" : "outline"}>{t(item.role)}</Badge></td>
                      <td className="px-4 py-3"><Badge variant={item.isBlocked ? "destructive" : "secondary"}>{t(item.isBlocked ? "blocked" : "active")}</Badge></td>
                      <td className="px-4 py-3">{item.itemsCount}</td>
                      <td className="px-4 py-3"><time dateTime={item.createdAt}>{new Date(item.createdAt).toISOString().slice(0, 10)}</time></td>
                      <td className="px-4 py-3">
                        {isSelf ? <Badge variant="outline">{t("you")}</Badge> : (
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" variant="outline" onClick={() => choose(item, { role: item.role === "admin" ? "user" : "admin" }, t(item.role === "admin" ? "removeAdmin" : "makeAdmin"))}>{t(item.role === "admin" ? "removeAdmin" : "makeAdmin")}</Button>
                            <Button size="sm" variant={item.isBlocked ? "outline" : "destructive"} onClick={() => choose(item, { isBlocked: !item.isBlocked }, t(item.isBlocked ? "unblock" : "block"))}>{t(item.isBlocked ? "unblock" : "block")}</Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {!error && <div className="px-4 pb-4"><AdminPager page={page} limit={LIMIT} total={total} onChange={setPage} /></div>}
      </CardContent></Card>
      {actionError && !selected && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="presentation">
          <div className="w-full max-w-md space-y-4 rounded-xl border bg-background p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="user-change-heading">
            <h2 id="user-change-heading" className="text-lg font-semibold">{selected.label}</h2>
            <p className="text-sm text-muted-foreground">{t("confirmUserChange")}</p>
            {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>{t("cancel")}</Button>
              <Button variant={selected.patch.isBlocked ? "destructive" : "default"} disabled={saving} onClick={() => void applyChange()}>{t("confirm")}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
