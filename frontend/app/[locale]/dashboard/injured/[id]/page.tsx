"use client"

import { use, useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"
import { ArrowLeft, Clock, Loader2, MapPin, PawPrint, Phone, User } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "@/i18n/navigation"
import { animalsService, type InjuredAnimalResponse } from "@/lib/api/animals"
import { useFormatMoney } from "@/lib/format-money"
import { translateApiError } from "@/lib/translate-api-error"
import { ContentLanguageText } from "@/components/content-language"
import { StaticLocationMap } from "@/components/map/static-location-map"
import { useRelativeTime } from "@/lib/relative-time"
import { useCurrentUser } from "@/hooks/use-current-user"

export default function AnimalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const t = useTranslations("injured")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const relativeTime = useRelativeTime()
  const formatMoney = useFormatMoney()
  const router = useRouter()
  const { user, ready: userReady } = useCurrentUser()
  const { id } = use(params)
  const numericId = Number(id)
  const [animal, setAnimal] = useState<InjuredAnimalResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notFound, setNotFound] = useState(false)
  const [actionError, setActionError] = useState("")
  const [actionLoading, setActionLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const loadAnimal = useCallback(async () => {
    if (!Number.isSafeInteger(numericId) || numericId < 1) {
      setNotFound(true)
      setLoading(false)
      return
    }

    setLoading(true)
    setError("")
    setNotFound(false)
    const response = await animalsService.getInjuredAnimalById(numericId)
    if (response.error) {
      if (response.error === "Injured animal report not found") setNotFound(true)
      else setError(translateApiError(response.error, te))
    } else if (response.data) {
      setAnimal(response.data)
    } else {
      setNotFound(true)
    }
    setLoading(false)
  }, [numericId, te])

  useEffect(() => {
    void loadAnimal()
  }, [loadAnimal])

  async function markResolved() {
    if (!animal || actionLoading) return
    setActionLoading(true)
    setActionError("")
    const response = await animalsService.updateInjuredAnimal(animal.id, { status: "resolved" })
    if (response.data) {
      setAnimal(response.data)
    } else {
      setActionError(response.error ? translateApiError(response.error, te) : t("actionError"))
    }
    setActionLoading(false)
  }

  async function deleteReport() {
    if (!animal || actionLoading) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setActionLoading(true)
    setActionError("")
    const response = await animalsService.deleteInjuredAnimal(animal.id)
    if (response.error) {
      setActionError(translateApiError(response.error, te))
      setConfirmDelete(false)
    } else {
      router.push("/dashboard/injured")
    }
    setActionLoading(false)
  }

  const isOwner = Boolean(
    userReady &&
    user &&
    animal &&
    user.id != null &&
    animal.userId != null &&
    String(user.id) === String(animal.userId),
  )

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-5 lg:col-span-2">
            <Skeleton className="aspect-[16/9] w-full" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (error || notFound || !animal) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <PawPrint className="h-10 w-10 text-muted-foreground" />
        <p role={error ? "alert" : undefined} className={error ? "text-sm text-destructive" : "text-lg text-muted-foreground"}>
          {error || t("notFound")}
        </p>
        {error && <Button variant="outline" className="rounded-full" onClick={() => void loadAnimal()}>{t("tryAgain")}</Button>}
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/dashboard/injured"><ArrowLeft className="mr-2 h-4 w-4" />{t("back")}</Link>
        </Button>
      </div>
    )
  }

  const title = animal.animalName || t("unnamedAnimal")
  const percentage = animal.fundingGoal ? Math.min((animal.amountRaised / animal.fundingGoal) * 100, 100) : null

  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" size="sm" className="mb-1 -ml-2 w-fit text-muted-foreground" asChild>
        <Link href="/dashboard/injured"><ArrowLeft className="mr-2 h-4 w-4" />{t("back")}</Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-secondary/40">
            {animal.imageUrl ? (
              <Image src={animal.imageUrl} alt={animal.animalName ? t("photoOf", { name: animal.animalName }) : t("photoOfUnnamed")} lang={animal.language} fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center"><PawPrint className="h-16 w-16 text-muted-foreground/60" /></div>
            )}
            <Badge variant={animal.status === "active" ? "default" : "secondary"} className="absolute left-4 top-4 rounded-full">
              {enums(`status.${animal.status}`)}
            </Badge>
          </div>

          <div>
            <ContentLanguageText language={animal.language}>
              <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{title}</h1>
            </ContentLanguageText>
            {animal.species && <p className="mt-1 text-base text-muted-foreground">{enums(`species.${animal.species}`)}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <ContentLanguageText language={animal.language} showBadge={false}>
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{animal.location}</span>
            </ContentLanguageText>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{t("reported")} {relativeTime(new Date(animal.createdAt))}</span>
            <span className="flex items-center gap-1.5"><User className="h-4 w-4" />{t("reportedBy")} {animal.userName}</span>
          </div>

          {animal.latitude !== null && animal.longitude !== null && (
            <StaticLocationMap latitude={animal.latitude} longitude={animal.longitude} type="injured" />
          )}

          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 text-base font-semibold text-foreground">{t("about")}</h2>
              <ContentLanguageText language={animal.language} showBadge={false}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{animal.condition}</p>
              </ContentLanguageText>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit border-border/60 lg:sticky lg:top-24">
          <CardContent className="flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-foreground">{t("fundingProgress")}</h2>
              <Badge variant="outline" className="rounded-full">{enums(`urgency.${animal.urgencyLevel}`)}</Badge>
            </div>
            {percentage != null && animal.fundingGoal != null ? (
              <>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold text-primary font-serif">{formatMoney(animal.amountRaised)}</span>
                  <span className="text-sm text-muted-foreground">{t("of")}{formatMoney(animal.fundingGoal)}</span>
                </div>
                <Progress value={percentage} className="h-3" />
                <p className="text-xs text-muted-foreground">{t("fundedPercent", { percent: Math.round(percentage) })}</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{t("noFundingGoal")}</p>
            )}
            <div className="border-t border-border pt-4">
              <p className="mb-2 font-medium text-foreground">{t("contactInfo")}</p>
              <p className="text-sm text-muted-foreground">{animal.userName}</p>
              {animal.contactPhone && (
                <Button asChild className="mt-3 w-full rounded-full">
                  <a href={`tel:${animal.contactPhone}`}><Phone className="mr-2 h-4 w-4" />{t("call")}</a>
                </Button>
              )}
            </div>
            {isOwner && (
              <div className="flex flex-col gap-2 border-t border-border pt-4">
                {animal.status !== "resolved" && (
                  <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={() => void markResolved()}
                    disabled={actionLoading}
                  >
                    {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t("markResolved")}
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
                {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
