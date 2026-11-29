"use client"

import { useCallback, useEffect, useState } from "react"
import { Bell, Loader2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link, useRouter } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  NOTIFICATIONS_UPDATED_EVENT,
  notificationsService,
  type NotificationItem,
} from "@/lib/api/notifications"
import { useToast } from "@/hooks/use-toast"
import { NotificationMessage, NotificationTimestamp } from "./notification-display"
import { notificationTarget } from "./notification-target"

export function NotificationBell({ label }: { label: string }) {
  const t = useTranslations("notifications")
  const router = useRouter()
  const { toast } = useToast()
  const [unread, setUnread] = useState(0)
  const [items, setItems] = useState<NotificationItem[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const refreshCount = useCallback(async () => {
    const response = await notificationsService.unreadCount()
    if (response.data) setUnread(response.data.count)
  }, [])

  const loadLatest = useCallback(async () => {
    setLoading(true)
    setError(false)
    const response = await notificationsService.list(1, 10)
    setLoading(false)
    if (response.error || !response.data) {
      setError(true)
      return
    }
    setItems(response.data.items)
    setUnread(response.data.unread)
  }, [])

  useEffect(() => {
    void refreshCount()
    let timer: number | undefined
    const schedulePoll = () => {
      if (timer !== undefined) window.clearTimeout(timer)
      if (document.visibilityState !== "visible") return
      timer = window.setTimeout(() => {
        void refreshCount()
        schedulePoll()
      }, 30_000)
    }
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") {
        if (timer !== undefined) window.clearTimeout(timer)
        return
      }
      void refreshCount()
      if (open) void loadLatest()
      schedulePoll()
    }
    const onNotificationsUpdated = () => {
      void refreshCount()
      if (open) void loadLatest()
    }
    schedulePoll()
    document.addEventListener("visibilitychange", onVisibilityChange)
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, onNotificationsUpdated)
    return () => {
      if (timer !== undefined) window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, onNotificationsUpdated)
    }
  }, [loadLatest, open, refreshCount])

  async function openNotification(item: NotificationItem) {
    if (!item.readAt) {
      const readResponse = await notificationsService.markRead(item.id)
      if (readResponse.error) {
        toast({ title: t("actionError"), variant: "destructive" })
      } else {
        const now = new Date().toISOString()
        setItems((current) => current.map((entry) =>
          entry.id === item.id ? { ...entry, readAt: now } : entry,
        ))
        setUnread((count) => Math.max(0, count - 1))
      }
    }

    if (item.type === "content_removed") {
      toast({ title: t("targetMissing") })
      return
    }
    const target = await notificationTarget(item)
    if (target.exists && target.href) {
      router.push(target.href)
    } else if (target.notFound) {
      toast({ title: t("targetMissing") })
    } else if (target.error) {
      toast({ title: t("actionError"), variant: "destructive" })
    }
  }

  async function markAllRead() {
    const response = await notificationsService.markAllRead()
    if (response.error) {
      toast({ title: t("actionError"), variant: "destructive" })
      return
    }
    const now = new Date().toISOString()
    setItems((current) => current.map((item) => item.readAt ? item : { ...item, readAt: now }))
    setUnread(0)
  }

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) {
          void loadLatest()
          void refreshCount()
        }
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={label}>
          <Bell className="h-5 w-5 text-muted-foreground" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">{t("title")}</h2>
          {unread > 0 && (
            <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={markAllRead}>
              {t("markAllRead")}
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto p-1">
          {loading ? (
            <div className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : error ? (
            <div className="space-y-2 p-4 text-center text-sm text-muted-foreground">
              <p>{t("loadError")}</p>
              <Button variant="outline" size="sm" onClick={() => void loadLatest()}>{t("tryAgain")}</Button>
            </div>
          ) : items.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">{t("empty")}</p>
          ) : items.map((item) => (
            <DropdownMenuItem
              key={item.id}
              onSelect={() => void openNotification(item)}
              className="block cursor-pointer whitespace-normal rounded-md px-3 py-3"
            >
              <div className="flex items-start gap-2">
                {!item.readAt && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                <div className="min-w-0 flex-1">
                  <p className={`text-sm leading-5 ${item.readAt ? "text-muted-foreground" : "font-medium text-foreground"}`}>
                    <NotificationMessage item={item} />
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <NotificationTimestamp createdAt={item.createdAt} />
                  </p>
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuItem asChild className="justify-center border-t border-border py-3 font-medium text-primary">
          <Link href="/dashboard/notifications">{t("viewAll")}</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
