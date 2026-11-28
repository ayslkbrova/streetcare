"use client"

import { useCallback, useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LocationsMap } from "@/components/map/locations-map"
import type { MapLocation } from "@/components/map/map-types"
import { animalsService } from "@/lib/api/animals"
import { sheltersService } from "@/lib/api/shelters"

export function MapSection() {
  const t = useTranslations("map.sharedComponents.landing")
  const [markers, setMarkers] = useState<MapLocation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const loadPins = useCallback(async () => {
    setLoading(true)
    setError(false)
    const [injured, lostFound, shelters] = await Promise.all([
      animalsService.getInjuredAnimals(),
      animalsService.getLostFoundAnimals(),
      sheltersService.getAllShelters(),
    ])
    if ([injured, lostFound, shelters].some((response) => response.error || !response.data)) {
      setError(true)
      setLoading(false)
      return
    }

    const latest: Array<{ createdAt: string; marker: MapLocation }> = [
      ...(injured.data ?? [])
        .filter((item) => item.status !== "resolved" && item.latitude !== null && item.longitude !== null)
        .map((item) => ({
          createdAt: item.createdAt,
          marker: {
            id: item.id,
            type: "injured" as const,
            title: item.animalName || item.condition,
            imageUrl: item.imageUrl,
            latitude: item.latitude as number,
            longitude: item.longitude as number,
            language: item.language,
            urgencyLevel: item.urgencyLevel,
            status: item.status,
          },
        })),
      ...(lostFound.data ?? [])
        .filter((item) => !item.isResolved && item.latitude !== null && item.longitude !== null)
        .map((item) => ({
          createdAt: item.createdAt,
          marker: {
            id: item.id,
            type: "lostFound" as const,
            title: item.petName || item.description,
            imageUrl: item.imageUrl,
            latitude: item.latitude as number,
            longitude: item.longitude as number,
            language: item.language,
            status: item.status,
          },
        })),
      ...(shelters.data ?? [])
        .filter((item) => item.latitude !== null && item.longitude !== null)
        .map((item) => ({
          createdAt: item.createdAt,
          marker: {
            id: item.id,
            type: "shelter" as const,
            title: item.title,
            imageUrl: null,
            latitude: item.latitude as number,
            longitude: item.longitude as number,
            language: item.language,
            status: item.status,
          },
        })),
    ]

    setMarkers(latest.sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
      .slice(0, 20)
      .map(({ marker }) => marker))
    setLoading(false)
  }, [])

  useEffect(() => {
    void loadPins()
  }, [loadPins])

  return (
    <section id="map" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center text-center">
          <Badge variant="secondary" className="mb-4 rounded-full border border-border px-4 py-1.5 text-sm">
            {t("badge")}
          </Badge>
          <h2 className="text-balance font-serif text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t("description")}
          </p>
        </div>

        <div className="relative h-[520px] overflow-hidden rounded-2xl border border-border bg-secondary/50 shadow-sm">
          {loading && (
            <div className="absolute inset-0 z-[500] animate-pulse bg-muted/70" aria-label={t("loading")} />
          )}
          {!loading && error && (
            <div className="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-3 bg-background/90 p-6 text-center">
              <p role="alert" className="text-sm text-destructive">{t("loadError")}</p>
              <Button variant="outline" className="rounded-full" onClick={() => void loadPins()}>
                {t("tryAgain")}
              </Button>
            </div>
          )}
          {!loading && !error && markers.length === 0 && (
            <div className="absolute left-4 top-4 z-[500] rounded-lg bg-card/90 px-3 py-2 text-sm text-muted-foreground shadow-sm">
              {t("empty")}
            </div>
          )}
          <LocationsMap markers={markers} />
        </div>
      </div>
    </section>
  )
}
