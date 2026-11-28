"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { AlertTriangle, Clock, MapPin, PawPrint, Plus } from "lucide-react"
import { ReportAnimalModal } from "@/components/report-animal-modal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "@/i18n/navigation"
import { animalsService, type InjuredAnimalResponse, type UrgencyLevel } from "@/lib/api/animals"
import { useFormatMoney } from "@/lib/format-money"
import { translateApiError } from "@/lib/translate-api-error"
import { ContentLanguageText } from "@/components/content-language"
import { useRelativeTime } from "@/lib/relative-time"

export default function InjuredAnimalsPage() {
  const t = useTranslations("injured")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const relativeTime = useRelativeTime()
  const formatMoney = useFormatMoney()
  const [animals, setAnimals] = useState<InjuredAnimalResponse[]>([])
  const [showReportModal, setShowReportModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadAnimals = useCallback(async () => {
    setLoading(true)
    setError("")
    const response = await animalsService.getInjuredAnimals()
    if (response.error || !response.data) {
      setError(response.error ? translateApiError(response.error, te) : t("loadError"))
      setLoading(false)
      return
    }
    setAnimals(
      response.data
        .filter((animal) => animal.status === "active")
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    )
    setLoading(false)
  }, [t, te])

  useEffect(() => {
    void loadAnimals()
  }, [loadAnimals])

  function urgencyVariant(level: UrgencyLevel) {
    if (level === "critical" || level === "urgent") return "destructive" as const
    if (level === "moderate") return "default" as const
    return "secondary" as const
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button className="w-fit rounded-full" size="lg" onClick={() => setShowReportModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("report")}
        </Button>
      </div>

      {error ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/20 p-8 text-center">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button variant="outline" className="rounded-full" onClick={() => void loadAnimals()}>{t("tryAgain")}</Button>
        </div>
      ) : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Card key={index} className="overflow-hidden border-border/60">
              <Skeleton className="aspect-[4/3] rounded-none" />
              <CardContent className="flex flex-col gap-3 p-5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : animals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-12 text-center">
          <PawPrint className="h-10 w-10 text-muted-foreground" />
          <p className="font-medium text-foreground">{t("emptyTitle")}</p>
          <p className="max-w-md text-sm text-muted-foreground">{t("emptyText")}</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {animals.map((animal) => {
            const title = animal.animalName || t("unnamedAnimal")
            const percentage = animal.fundingGoal ? Math.min((animal.amountRaised / animal.fundingGoal) * 100, 100) : null
            return (
              <Link key={animal.id} href={`/dashboard/injured/${animal.id}`}>
                <Card className="h-full overflow-hidden border-border/60 transition-shadow hover:shadow-md">
                  <div className="relative aspect-[4/3] bg-secondary/40">
                    {animal.imageUrl ? (
                      <Image src={animal.imageUrl} alt={animal.animalName ? t("photoOf", { name: animal.animalName }) : t("photoOfUnnamed")} lang={animal.language} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center"><PawPrint className="h-12 w-12 text-muted-foreground/60" /></div>
                    )}
                    <Badge variant={urgencyVariant(animal.urgencyLevel)} className="absolute left-3 top-3 rounded-full">
                      <AlertTriangle className="mr-1 h-3 w-3" />
                      {enums(`urgency.${animal.urgencyLevel}`)}
                    </Badge>
                  </div>
                  <CardContent className="flex flex-col gap-3 p-5">
                    <ContentLanguageText language={animal.language} className="flex flex-col gap-3">
                      <h2 className="truncate font-semibold text-foreground">{title}</h2>
                      <p className="line-clamp-3 text-sm text-muted-foreground">{animal.condition}</p>
                      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{animal.location}</span>
                      </div>
                    </ContentLanguageText>
                    {animal.species && <Badge variant="outline" className="w-fit rounded-full text-[11px]">{enums(`species.${animal.species}`)}</Badge>}
                    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" />{t("reported")} {relativeTime(new Date(animal.createdAt))}</span>
                    </div>
                    {percentage != null && animal.fundingGoal != null && (
                      <div>
                        <div className="mb-1.5 flex items-baseline justify-between text-sm">
                          <span className="font-semibold text-primary">{formatMoney(animal.amountRaised)}</span>
                          <span className="text-xs text-muted-foreground">{t("of")}{formatMoney(animal.fundingGoal)}</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      <ReportAnimalModal
        open={showReportModal}
        onOpenChange={setShowReportModal}
        onSubmitted={() => void loadAnimals()}
      />
    </div>
  )
}
