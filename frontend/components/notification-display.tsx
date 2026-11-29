"use client"

import { useTranslations } from "next-intl"
import { useRelativeTime } from "@/lib/relative-time"
import type { NotificationItem } from "@/lib/api/notifications"

function dataText(data: Record<string, unknown> | null, key: string, fallback = "") {
  const value = data?.[key]
  return typeof value === "string" || typeof value === "number" ? String(value) : fallback
}

export function NotificationMessage({ item }: { item: NotificationItem }) {
  const t = useTranslations("notifications")
  const data = item.data
  const title = dataText(data, "title", t("unknownTitle"))
  const reason = dataText(data, "reason", t("noReason"))
  const name = dataText(data, "name", title)
  const contentType = dataText(data, "contentType", item.targetType ?? "post")
  const distance = Math.max(0, Math.round(Number(data?.distanceMeters) || 0))

  switch (item.type) {
    case "nearby_injured": {
      const urgency = dataText(data, "urgencyLevel", "moderate")
      const urgencyKey = ["low", "moderate", "urgent", "critical"].includes(urgency)
        ? urgency
        : "moderate"
      return <>{t("messages.nearbyInjured", {
        title,
        distance,
        urgencyLevel: t(`urgency.${urgencyKey}`),
      })}</>
    }
    case "nearby_lost_found": {
      const kind = dataText(data, "kind", "lost")
      return <>{t("messages.nearbyLostFound", {
        title,
        distance,
        kind: t(kind === "found" ? "kinds.found" : "kinds.lost"),
      })}</>
    }
    case "shelter_approved":
      return <>{t("messages.shelterApproved", { name })}</>
    case "shelter_rejected":
      return <>{t("messages.shelterRejected", { name, reason })}</>
    case "content_removed": {
      const typeKey = ["injured", "lostFound", "post", "shelter"].includes(contentType)
        ? contentType
        : "post"
      return <>{t("messages.contentRemoved", {
        contentType: t(`contentTypes.${typeKey}`),
        title: dataText(data, "title", t("unknownTitle")),
        reason,
      })}</>
    }
  }
}

export function NotificationTimestamp({ createdAt }: { createdAt: string }) {
  const relativeTime = useRelativeTime()
  return <time dateTime={createdAt}>{relativeTime(new Date(createdAt))}</time>
}
