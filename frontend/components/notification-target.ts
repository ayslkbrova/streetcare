import { animalsService } from "@/lib/api/animals"
import { postsService } from "@/lib/api/posts"
import { sheltersService } from "@/lib/api/shelters"
import type { NotificationItem } from "@/lib/api/notifications"

function targetResult(href: string, response: { data?: unknown; error?: string }) {
  const error = response.error
  const notFound = !response.data && (
    !error
    || error.toLowerCase().includes("not found")
    || error.includes("(404)")
    || error.includes("404")
  )
  return { href, exists: !!response.data, error, notFound }
}

export async function notificationTarget(item: NotificationItem) {
  if (item.type === "content_removed") {
    return { href: null, exists: false, error: undefined, notFound: true }
  }
  if (!item.targetId) {
    return { href: null, exists: false, error: undefined, notFound: true }
  }

  const id = item.targetId
  switch (item.targetType) {
    case "injured":
      return targetResult(`/dashboard/injured/${id}`, await animalsService.getInjuredAnimalById(id))
    case "lostFound":
      return targetResult(`/dashboard/lost-found/${id}`, await animalsService.getLostFoundAnimalById(id))
    case "shelter":
      return targetResult(`/dashboard/shelters/${id}`, await sheltersService.getShelterById(id))
    case "post":
      return targetResult(`/dashboard/my-posts/${id}`, await postsService.getPostById(id))
    default:
      return { href: null, exists: false, error: undefined, notFound: true }
  }
}
