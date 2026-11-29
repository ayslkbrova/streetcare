"use client"

import { useCallback, useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { Calendar, Heart, MapPin, PawPrint, Plus } from "lucide-react"
import { AddPostModal } from "@/components/add-post-modal"
import { ContentLanguageText } from "@/components/content-language"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "@/i18n/navigation"
import { animalsService, type InjuredAnimalResponse, type LostFoundResponse } from "@/lib/api/animals"
import { postsService, type PostResponse } from "@/lib/api/posts"
import { sheltersService, type ShelterResponse } from "@/lib/api/shelters"
import { useFormatMoney } from "@/lib/format-money"
import { translateApiError } from "@/lib/translate-api-error"
import { useRelativeTime } from "@/lib/relative-time"

type MyPostItem = {
  id: number
  kind: "campaign" | "injured" | "lostFound" | "shelter"
  title: string
  createdAt: string
  status: string
  language: PostResponse["language"]
  href: string
  location: string
  rejectionReason?: string | null
  amountRaised?: number
  fundingGoal?: number | null
}

function mapPost(post: PostResponse): MyPostItem {
  return {
    id: post.id,
    kind: "campaign",
    title: post.title,
    createdAt: post.createdAt,
    status: post.status,
    language: post.language,
    href: `/dashboard/my-posts/${post.id}`,
    location: post.location ?? "",
    amountRaised: post.amountRaised,
    fundingGoal: post.fundingGoal,
  }
}

function mapInjured(animal: InjuredAnimalResponse, fallbackTitle: string): MyPostItem {
  return {
    id: animal.id,
    kind: "injured",
    title: animal.animalName || fallbackTitle,
    createdAt: animal.createdAt,
    status: animal.status,
    language: animal.language,
    href: `/dashboard/injured/${animal.id}`,
    location: animal.location,
    amountRaised: animal.amountRaised,
    fundingGoal: animal.fundingGoal,
  }
}

function mapLostFound(animal: LostFoundResponse, fallbackTitle: string): MyPostItem {
  return {
    id: animal.id,
    kind: "lostFound",
    title: animal.petName || fallbackTitle,
    createdAt: animal.createdAt,
    status: animal.isResolved ? "resolved" : animal.status,
    language: animal.language,
    href: `/dashboard/lost-found/${animal.id}`,
    location: animal.location,
  }
}

function mapShelter(shelter: ShelterResponse): MyPostItem {
  return {
    id: shelter.id,
    kind: "shelter",
    title: shelter.title,
    createdAt: shelter.createdAt,
    status: shelter.status,
    language: shelter.language,
    href: `/dashboard/shelters/${shelter.id}`,
    location: shelter.address,
    rejectionReason: shelter.rejectionReason,
  }
}

export default function MyPostsPage() {
  const t = useTranslations("posts")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const relativeTime = useRelativeTime()
  const formatMoney = useFormatMoney()
  const [items, setItems] = useState<MyPostItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showAddPost, setShowAddPost] = useState(false)

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError("")
    const [posts, injured, lostFound, shelters] = await Promise.all([
      postsService.getMyPosts(),
      animalsService.getMyInjuredAnimals(),
      animalsService.getMyLostFoundAnimals(),
      sheltersService.getMyShelters(),
    ])
    const failure = [posts, injured, lostFound, shelters].find((response) => response.error)
    if (failure?.error) {
      setError(translateApiError(failure.error, te))
      setLoading(false)
      return
    }
    if (!posts.data || !injured.data || !lostFound.data || !shelters.data) {
      setError(t("loadError"))
      setLoading(false)
      return
    }

    const combined = [
      ...posts.data.map(mapPost),
      ...injured.data.map((animal) => mapInjured(animal, t("unnamedAnimal"))),
      ...lostFound.data.map((animal) => mapLostFound(animal, t("unknownName"))),
      ...shelters.data.map(mapShelter),
    ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    setItems(combined)
    setLoading(false)
  }, [t, te])

  useEffect(() => {
    void loadItems()
  }, [loadItems])

  const kindLabel: Record<MyPostItem["kind"], string> = {
    campaign: t("types.campaign"),
    injured: t("types.injured"),
    lostFound: t("types.lostFound"),
    shelter: t("types.shelter"),
  }

  function statusLabel(status: string) {
    if (status === "pending") return enums("status.pending")
    if (status === "approved") return enums("status.approved")
    if (status === "rejected") return enums("status.rejected")
    if (status === "resolved") return enums("status.resolved")
    if (status === "closed") return enums("status.closed")
    if (status === "completed") return enums("status.completed")
    if (status === "lost") return enums("status.lost")
    if (status === "found") return enums("status.found")
    return enums("status.active")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button className="w-fit rounded-full" size="lg" onClick={() => setShowAddPost(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("new")}
        </Button>
      </div>

      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("allPostsCount", { count: items.length })}</CardTitle>
          <CardDescription>{t("allPostsText")}</CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/20 p-8 text-center">
              <p role="alert" className="text-sm text-destructive">{error}</p>
              <Button variant="outline" className="rounded-full" onClick={() => void loadItems()}>
                {t("tryAgain")}
              </Button>
            </div>
          ) : loading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="flex items-center gap-4 rounded-xl border border-border/60 p-4">
                  <Skeleton className="h-10 w-10 rounded-lg" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-12 text-center">
              <PawPrint className="h-10 w-10 text-muted-foreground" />
              <p className="font-medium text-foreground">{t("emptyTitle")}</p>
              <p className="max-w-md text-sm text-muted-foreground">{t("emptyText")}</p>
              <Button className="mt-2 rounded-full" onClick={() => setShowAddPost(true)}>
                <Plus className="mr-2 h-4 w-4" />
                {t("new")}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <Link
                  key={`${item.kind}-${item.id}`}
                  href={item.href}
                  className="flex flex-col gap-3 rounded-xl border border-border/60 p-4 transition-colors hover:bg-secondary/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      {item.kind === "campaign" ? (
                        <Heart className="h-5 w-5 text-primary" />
                      ) : item.kind === "shelter" ? (
                        <MapPin className="h-5 w-5 text-primary" />
                      ) : (
                        <PawPrint className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <ContentLanguageText language={item.language} className="min-w-0">
                        <p className="truncate font-medium text-foreground">{item.title}</p>
                      </ContentLanguageText>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {relativeTime(new Date(item.createdAt))}
                        </span>
                        {item.location && (
                          <ContentLanguageText language={item.language} showBadge={false}>
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.location}</span>
                          </ContentLanguageText>
                        )}
                        {item.fundingGoal != null && item.amountRaised != null && (
                          <span className="font-medium text-primary">
                            {formatMoney(item.amountRaised)} / {formatMoney(item.fundingGoal)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="outline" className="rounded-full text-[11px]">{kindLabel[item.kind]}</Badge>
                    <Badge variant={item.status === "active" || item.status === "approved" || item.status === "found" ? "default" : "secondary"} className="rounded-full text-[11px]">
                      {statusLabel(item.status)}
                    </Badge>
                  </div>
                  {item.kind === "shelter" && item.status === "rejected" && item.rejectionReason && (
                    <p className="text-xs text-destructive sm:max-w-xs">{item.rejectionReason}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddPostModal
        open={showAddPost}
        onOpenChange={setShowAddPost}
        onCreated={() => void loadItems()}
      />
    </div>
  )
}
