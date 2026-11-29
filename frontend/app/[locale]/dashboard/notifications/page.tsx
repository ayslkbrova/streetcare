"use client"

import { useCallback, useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import {
  notificationsService,
  notifyNotificationsUpdated,
  type NotificationItem,
  type NotificationPage,
} from "@/lib/api/notifications"
import { NotificationMessage, NotificationTimestamp } from "@/components/notification-display"
import { notificationTarget } from "@/components/notification-target"

const PAGE_SIZE = 20

export default function NotificationsPage() {
  const t = useTranslations("notifications")
  const router = useRouter()
  const { toast } = useToast()
  const [result, setResult] = useState<NotificationPage | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const load = useCallback(async (nextPage: number) => {
    setLoading(true)
    setError(false)
    const response = await notificationsService.list(nextPage, PAGE_SIZE)
    setLoading(false)
    if (response.error || !response.data) {
      setError(true)
      return
    }
    setResult(response.data)
    setPage(nextPage)
  }, [])

  useEffect(() => {
    void load(1)
  }, [load])

  async function openNotification(item: NotificationItem) {
    if (!item.readAt) {
      const readResponse = await notificationsService.markRead(item.id)
      if (readResponse.error) {
        toast({ title: t("actionError"), variant: "destructive" })
      } else {
        notifyNotificationsUpdated()
        const now = new Date().toISOString()
        setResult((current) => current && ({
          ...current,
          unread: Math.max(0, current.unread - 1),
          items: current.items.map((entry) =>
            entry.id === item.id ? { ...entry, readAt: now } : entry,
          ),
        }))
      }
    }

    if (item.type === "content_removed") {
      toast({ title: t("targetMissing") })
      return
    }
    const target = await notificationTarget(item)
    if (target.exists && target.href) router.push(target.href)
    else if (target.notFound) toast({ title: t("targetMissing") })
    else if (target.error) toast({ title: t("actionError"), variant: "destructive" })
  }

  async function markAllRead() {
    const response = await notificationsService.markAllRead()
    if (response.error) {
      toast({ title: t("actionError"), variant: "destructive" })
      return
    }
    notifyNotificationsUpdated()
    const now = new Date().toISOString()
    setResult((current) => current && ({
      ...current,
      unread: 0,
      items: current.items.map((item) => item.readAt ? item : { ...item, readAt: now }),
    }))
  }

  const pageCount = Math.max(1, Math.ceil((result?.total ?? 0) / PAGE_SIZE))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground md:text-3xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("pageDescription")}</p>
        </div>
        {result && (
          <Button variant="outline" disabled={!result.unread} onClick={markAllRead}>
            {t("markAllRead")}
          </Button>
        )}
      </div>

      <Card className="border-border/60">
        <CardHeader><CardTitle className="text-base">{t("title")}</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex min-h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : error ? (
            <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted-foreground">{t("loadError")}</p>
              <Button variant="outline" onClick={() => void load(page)}>{t("tryAgain")}</Button>
            </div>
          ) : result?.items.length ? (
            <div className="divide-y divide-border">
              {result.items.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => void openNotification(item)}
                  className="flex w-full items-start gap-3 px-2 py-4 text-left transition-colors hover:bg-secondary/40"
                >
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.readAt ? "bg-transparent" : "bg-primary"}`} />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm leading-6 ${item.readAt ? "text-muted-foreground" : "font-medium text-foreground"}`}>
                      <NotificationMessage item={item} />
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      <NotificationTimestamp createdAt={item.createdAt} />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex min-h-40 items-center justify-center text-sm text-muted-foreground">{t("empty")}</div>
          )}
          {!loading && !error && pageCount > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => void load(page - 1)}>{t("previous")}</Button>
              <span className="text-xs text-muted-foreground">{t("pageOf", { page, total: pageCount })}</span>
              <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => void load(page + 1)}>{t("next")}</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
