"use client"

import { use, useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"
import {
  ArrowLeft,
  Clock,
  Loader2,
  MapPin,
  PawPrint,
  Phone,
  User,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { animalsService, type LostFoundResponse } from "@/lib/api/animals"
import { useCurrentUser } from "@/hooks/use-current-user"
import { useFormatMoney } from "@/lib/format-money"
import { translateApiError } from "@/lib/translate-api-error"
import { Link } from "@/i18n/navigation"
import { ContentLanguageText } from "@/components/content-language"
import { StaticLocationMap } from "@/components/map/static-location-map"
import { useRelativeTime } from "@/lib/relative-time"

export default function PetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const t = useTranslations("lostFound")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const relativeTime = useRelativeTime()
  const formatMoney = useFormatMoney()
  const router = useRouter()
  const { user, ready: userReady } = useCurrentUser()
  const { id } = use(params)
  const numericId = Number(id)
  const [pet, setPet] = useState<LostFoundResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notFound, setNotFound] = useState(false)
  const [actionError, setActionError] = useState("")
  const [actionLoading, setActionLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const loadPet = useCallback(async () => {
    if (!Number.isSafeInteger(numericId) || numericId < 1) {
      setNotFound(true)
      setLoading(false)
      return
    }

    setLoading(true)
    setError("")
    setNotFound(false)
    const response = await animalsService.getLostFoundAnimalById(numericId)
    if (response.error) {
      if (response.error === "Lost/found report not found") {
        setNotFound(true)
      } else {
        setError(translateApiError(response.error, te))
      }
    } else if (response.data) {
      setPet(response.data)
    } else {
      setNotFound(true)
    }
    setLoading(false)
  }, [numericId, te])

  useEffect(() => {
    void loadPet()
  }, [loadPet])

  async function markReunited() {
    if (!pet || actionLoading) return
    setActionLoading(true)
    setActionError("")
    const response = await animalsService.updateLostFoundAnimal(pet.id, { isResolved: true })
    if (response.data) {
      setPet(response.data)
    } else {
      setActionError(response.error ? translateApiError(response.error, te) : t("actionError"))
    }
    setActionLoading(false)
  }

  async function deleteReport() {
    if (!pet || actionLoading) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setActionLoading(true)
    setActionError("")
    const response = await animalsService.deleteLostFoundAnimal(pet.id)
    if (response.error) {
      setActionError(translateApiError(response.error, te))
      setConfirmDelete(false)
    } else {
      router.push("/dashboard/lost-found")
    }
    setActionLoading(false)
  }

  const isOwner = Boolean(
    userReady &&
    user &&
    pet &&
    user.id != null &&
    pet.userId != null &&
    String(user.id) === String(pet.userId),
  )

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-5 lg:col-span-2">
            <Skeleton className="aspect-[16/9] w-full" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-28 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (error || notFound || !pet) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <PawPrint className="h-10 w-10 text-muted-foreground" />
        <p role={error ? "alert" : undefined} className={error ? "text-sm text-destructive" : "text-lg text-muted-foreground"}>
          {error || t("notFound")}
        </p>
        {error && (
          <Button variant="outline" className="rounded-full" onClick={() => void loadPet()}>
            {t("tryAgain")}
          </Button>
        )}
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/dashboard/lost-found">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back")}
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" size="sm" className="mb-1 -ml-2 w-fit text-muted-foreground" asChild>
        <Link href="/dashboard/lost-found">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back")}
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-secondary/40">
            {pet.imageUrl ? (
              <Image
                src={pet.imageUrl}
                alt={t("photoOf", { name: pet.petName || t("unknownName") })}
                lang={pet.language}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <PawPrint className="h-16 w-16 text-muted-foreground/60" />
              </div>
            )}
            <div className="absolute left-4 top-4 flex gap-2">
              <Badge className={`rounded-full border-transparent ${pet.status === "lost" ? "bg-destructive text-white" : "bg-accent text-accent-foreground"}`}>
                {enums(`status.${pet.status}`)}
              </Badge>
              {pet.isResolved && <Badge variant="secondary" className="rounded-full">{t("reunited")}</Badge>}
            </div>
          </div>

          <div>
            <ContentLanguageText language={pet.language}>
              <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
                {pet.petName || t("unknownName")}
              </h1>
            </ContentLanguageText>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {pet.species && <Badge variant="outline" className="rounded-full">{enums(`species.${pet.species}`)}</Badge>}
              {pet.breed && (
                <ContentLanguageText language={pet.language} showBadge={false}>
                  <span className="text-base text-muted-foreground">{pet.breed}</span>
                </ContentLanguageText>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              <ContentLanguageText language={pet.language} showBadge={false}>{pet.location}</ContentLanguageText>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {relativeTime(new Date(pet.createdAt))}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              {t("reportedBy")} {pet.userName}
            </span>
          </div>

          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 text-base font-semibold text-foreground">{t("details")}</h2>
              <ContentLanguageText language={pet.language} showBadge={false}>
                <p className="text-sm leading-relaxed text-muted-foreground">{pet.description}</p>
              </ContentLanguageText>
              {pet.status === "lost" && pet.reward != null && (
                <p className="mt-4 font-medium text-primary">{t("reward")}: {formatMoney(pet.reward)}</p>
              )}
            </CardContent>
          </Card>

          {pet.latitude !== null && pet.longitude !== null && (
            <StaticLocationMap latitude={pet.latitude} longitude={pet.longitude} type="lostFound" status={pet.status} />
          )}
        </div>

        <Card className="h-fit border-border/60 lg:sticky lg:top-24">
          <CardContent className="flex flex-col gap-5 p-5">
            <div>
              <h2 className="text-base font-semibold text-foreground">{t("contactTitle")}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {t(pet.status === "lost" ? "lostHint" : "foundHint")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{pet.userName}</p>
                {pet.contactPhone && (
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    {pet.contactPhone}
                  </p>
                )}
              </div>
            </div>
            {pet.contactPhone && (
              <Button asChild className="w-full rounded-full" size="lg">
                <a href={`tel:${pet.contactPhone}`}>
                  <Phone className="mr-2 h-4 w-4" />
                  {t("call")}
                </a>
              </Button>
            )}
            {isOwner && (
              <div className="flex flex-col gap-2 border-t border-border pt-4">
                {!pet.isResolved && (
                  <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={() => void markReunited()}
                    disabled={actionLoading}
                  >
                    {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t("markReunited")}
                  </Button>
                )}
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    className="flex-1 rounded-full"
                    onClick={() => void deleteReport()}
                    disabled={actionLoading}
                  >
                    {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t(confirmDelete ? "confirmDelete" : "delete")}
                  </Button>
                  {confirmDelete && (
                    <Button
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setConfirmDelete(false)}
                      disabled={actionLoading}
                    >
                      {t("cancel")}
                    </Button>
                  )}
                </div>
              </div>
            )}
            {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
