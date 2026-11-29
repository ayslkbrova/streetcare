"use client"

import { use, useCallback, useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"
import { ArrowLeft, Loader2, MapPin, PawPrint, Phone } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "@/i18n/navigation"
import { sheltersService, type ShelterResponse } from "@/lib/api/shelters"
import { translateApiError } from "@/lib/translate-api-error"
import { useCurrentUser } from "@/hooks/use-current-user"
import { ContentLanguageText } from "@/components/content-language"
import { StaticLocationMap } from "@/components/map/static-location-map"

export default function ShelterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const t = useTranslations("shelter")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const router = useRouter()
  const { user, ready: userReady } = useCurrentUser()
  const { id } = use(params)
  const numericId = Number(id)
  const [shelter, setShelter] = useState<ShelterResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notFound, setNotFound] = useState(false)
  const [actionError, setActionError] = useState("")
  const [actionLoading, setActionLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const loadShelter = useCallback(async () => {
    if (!Number.isSafeInteger(numericId) || numericId < 1) {
      setNotFound(true)
      setLoading(false)
      return
    }

    setLoading(true)
    setError("")
    setNotFound(false)
    const response = await sheltersService.getShelterById(numericId)
    if (response.error) {
      if (response.error === "Shelter not found") setNotFound(true)
      else setError(translateApiError(response.error, te))
    } else if (response.data) {
      setShelter(response.data)
    } else {
      setNotFound(true)
    }
    setLoading(false)
  }, [numericId, te])

  useEffect(() => {
    void loadShelter()
  }, [loadShelter])

  async function deleteShelter() {
    if (!shelter || actionLoading) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setActionLoading(true)
    setActionError("")
    const response = await sheltersService.deleteShelter(shelter.id)
    if (response.error) {
      setActionError(translateApiError(response.error, te))
      setConfirmDelete(false)
    } else {
      router.push("/dashboard/my-posts")
    }
    setActionLoading(false)
  }

  const isOwner = Boolean(
    userReady &&
    user &&
    shelter &&
    user.id != null &&
    shelter.userId != null &&
    String(user.id) === String(shelter.userId),
  )

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-36 w-full" />
      </div>
    )
  }

  if (error || notFound || !shelter) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <PawPrint className="h-10 w-10 text-muted-foreground" />
        <p role={error ? "alert" : undefined} className={error ? "text-sm text-destructive" : "text-lg text-muted-foreground"}>
          {error || t("notFound")}
        </p>
        {error && (
          <Button variant="outline" className="rounded-full" onClick={() => void loadShelter()}>
            {t("tryAgain")}
          </Button>
        )}
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/dashboard/my-posts"><ArrowLeft className="mr-2 h-4 w-4" />{t("backToPosts")}</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Button variant="ghost" size="sm" className="mb-1 -ml-2 w-fit text-muted-foreground" asChild>
        <Link href="/dashboard/my-posts"><ArrowLeft className="mr-2 h-4 w-4" />{t("backToPosts")}</Link>
      </Button>
      <Card className="border-border/60">
        <CardContent className="flex flex-col gap-5 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge variant="secondary" className="mb-3 rounded-full">{enums(`shelterType.${shelter.type}`)}</Badge>
              <ContentLanguageText language={shelter.language}>
                <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{shelter.title}</h1>
              </ContentLanguageText>
            </div>
            <Badge variant={shelter.status === "approved" ? "default" : "outline"} className="rounded-full">
              {enums(`status.${shelter.status}`)}
            </Badge>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <ContentLanguageText language={shelter.language} showBadge={false}>{shelter.address}</ContentLanguageText>
          </div>
          {isOwner && shelter.status === "rejected" && shelter.rejectionReason && (
            <p className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              {shelter.rejectionReason}
            </p>
          )}
          {shelter.latitude !== null && shelter.longitude !== null && (
            <StaticLocationMap latitude={shelter.latitude} longitude={shelter.longitude} type="shelter" status={shelter.status} />
          )}
          {shelter.phone && (
            <a href={`tel:${shelter.phone}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground">
              <Phone className="h-4 w-4" />
              {shelter.phone}
            </a>
          )}
          {shelter.workingHours && (
            <p className="text-sm text-muted-foreground">{t("hours")}: <span lang={shelter.language}>{shelter.workingHours}</span></p>
          )}
          {shelter.description && (
            <div>
              <h2 className="mb-2 font-semibold text-foreground">{t("description")}</h2>
              <ContentLanguageText language={shelter.language} showBadge={false}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{shelter.description}</p>
              </ContentLanguageText>
            </div>
          )}
          {isOwner && (
            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  className="rounded-full"
                  onClick={() => void deleteShelter()}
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
  )
}
