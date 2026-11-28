"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Clock, MapPin, PawPrint, Phone, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "@/i18n/navigation"
import { animalsService, type LostFoundResponse } from "@/lib/api/animals"
import { useFormatMoney } from "@/lib/format-money"
import { translateApiError } from "@/lib/translate-api-error"
import { ReportPetModal } from "@/components/report-pet-modal"
import { ContentLanguageText } from "@/components/content-language"
import { useRelativeTime } from "@/lib/relative-time"

type FilterType = "all" | "lost" | "found"

export default function LostFoundPage() {
  const t = useTranslations("lostFound")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const relativeTime = useRelativeTime()
  const formatMoney = useFormatMoney()
  const [animals, setAnimals] = useState<LostFoundResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showReportPet, setShowReportPet] = useState(false)
  const [filter, setFilter] = useState<FilterType>("all")

  const loadAnimals = useCallback(async () => {
    setLoading(true)
    setError("")
    const response = await animalsService.getLostFoundAnimals()
    if (response.error || !response.data) {
      setError(response.error ? translateApiError(response.error, te) : t("loadError"))
      setLoading(false)
      return
    }
    setAnimals(
      response.data
        .filter((animal) => !animal.isResolved)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    )
    setLoading(false)
  }, [t, te])

  useEffect(() => {
    void loadAnimals()
  }, [loadAnimals])

  const filteredAnimals =
    filter === "all" ? animals : animals.filter((animal) => animal.status === filter)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button className="w-fit rounded-full" size="lg" onClick={() => setShowReportPet(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("report")}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["all", "lost", "found"] as const).map((value) => {
          const count =
            value === "all"
              ? animals.length
              : animals.filter((animal) => animal.status === value).length
          return (
            <Button
              key={value}
              variant={filter === value ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setFilter(value)}
            >
              {value === "all" ? t(value) : enums(`status.${value}`)}
              <span className="ml-1.5 text-xs opacity-70">({count})</span>
            </Button>
          )
        })}
      </div>

      {error ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/20 p-8 text-center">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button variant="outline" className="rounded-full" onClick={() => void loadAnimals()}>
            {t("tryAgain")}
          </Button>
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
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredAnimals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-12 text-center">
          <PawPrint className="h-10 w-10 text-muted-foreground" />
          <p className="font-medium text-foreground">{t("emptyTitle")}</p>
          <p className="max-w-md text-sm text-muted-foreground">{t("emptyText")}</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredAnimals.map((animal) => (
            <Card key={animal.id} className="overflow-hidden border-border/60">
              <Link href={`/dashboard/lost-found/${animal.id}`} className="block">
                <div className="relative aspect-[4/3] bg-secondary/40">
                  {animal.imageUrl ? (
                    <Image
                      src={animal.imageUrl}
                      alt={t("photoOf", { name: animal.petName || t("unknownName") })}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <PawPrint className="h-12 w-12 text-muted-foreground/60" />
                    </div>
                  )}
                  <Badge
                    className={`absolute left-3 top-3 rounded-full border-transparent text-[11px] ${
                      animal.status === "lost"
                        ? "bg-destructive text-white"
                        : "bg-accent text-accent-foreground"
                    }`}
                  >
                    {enums(`status.${animal.status}`)}
                  </Badge>
                </div>
                <CardContent className="flex flex-col gap-3 p-5">
                  {animal.species && <Badge variant="outline" className="w-fit rounded-full text-[11px]">{enums(`species.${animal.species}`)}</Badge>}
                  <ContentLanguageText language={animal.language} className="flex flex-col gap-3">
                    <h2 className="font-semibold text-foreground">
                      {animal.petName || t("unknownName")}
                    </h2>
                    {animal.breed && <p className="text-sm text-muted-foreground">{animal.breed}</p>}
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{animal.description}</p>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" />
                      {animal.location}
                    </span>
                  </ContentLanguageText>
                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      {relativeTime(new Date(animal.createdAt))}
                    </span>
                    {animal.status === "lost" && animal.reward != null && (
                      <span className="font-medium text-primary">{t("reward")}: {formatMoney(animal.reward)}</span>
                    )}
                  </div>
                </CardContent>
              </Link>
              {animal.contactPhone && (
                <div className="px-5 pb-5">
                  <Button asChild variant="outline" className="w-full rounded-full" size="sm">
                    <a href={`tel:${animal.contactPhone}`}>
                      <Phone className="mr-2 h-3.5 w-3.5" />
                      {t("call")}
                    </a>
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <ReportPetModal
        open={showReportPet}
        onOpenChange={setShowReportPet}
        onSubmitted={() => void loadAnimals()}
      />
    </div>
  )
}
