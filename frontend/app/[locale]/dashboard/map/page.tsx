"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useFormatter, useTranslations } from "next-intl"
import { LocateFixed, MapPin, PawPrint } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LocationsMap } from "@/components/map/locations-map"
import type { MapCoordinates, MapLocation } from "@/components/map/map-types"
import { ContentLanguageText } from "@/components/content-language"
import { animalsService } from "@/lib/api/animals"
import { nearbyService, type NearbyLocationResponse } from "@/lib/api/nearby"
import { sheltersService } from "@/lib/api/shelters"
import { translateApiError } from "@/lib/translate-api-error"
import { Link } from "@/i18n/navigation"
import { getMapMarkerColor } from "@/components/map/marker-styles"

type MapFilter = "all" | "injured" | "lost" | "found" | "shelter"
type LocationEntry = Omit<MapLocation, "latitude" | "longitude"> & {
  latitude: number | null
  longitude: number | null
  createdAt?: string
}

const radiusOptions = [200, 500, 1000, 5000]

export default function MapPage() {
  const t = useTranslations("map")
  const te = useTranslations("errors")
  const format = useFormatter()
  const [items, setItems] = useState<LocationEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState<MapFilter>("all")
  const [userLocation, setUserLocation] = useState<MapCoordinates | null>(null)
  const [radius, setRadius] = useState(200)
  const [nearbyItems, setNearbyItems] = useState<NearbyLocationResponse[] | null>(null)
  const [nearbyLoading, setNearbyLoading] = useState(false)
  const [nearbyError, setNearbyError] = useState("")
  const [locationHint, setLocationHint] = useState("")

  const loadLocations = useCallback(async () => {
    setLoading(true)
    setError("")
    const [injured, lostFound, shelters] = await Promise.all([
      animalsService.getInjuredAnimals(),
      animalsService.getLostFoundAnimals(),
      sheltersService.getAllShelters(),
    ])
    const failed = [injured, lostFound, shelters].find((response) => response.error || !response.data)
    if (failed) {
      setError(failed.error ? translateApiError(failed.error, te) : t("loadError"))
      setLoading(false)
      return
    }

    const mapItems: LocationEntry[] = [
      ...(injured.data ?? [])
        .filter((item) => item.status !== "resolved")
        .map((item) => ({
          id: item.id,
          type: "injured" as const,
          title: item.animalName || item.condition,
          imageUrl: item.imageUrl,
          latitude: item.latitude,
          longitude: item.longitude,
          href: `/dashboard/injured/${item.id}`,
          language: item.language,
          urgencyLevel: item.urgencyLevel,
          status: item.status,
          createdAt: item.createdAt,
        })),
      ...(lostFound.data ?? [])
        .filter((item) => !item.isResolved)
        .map((item) => ({
          id: item.id,
          type: "lostFound" as const,
          title: item.petName || t("unknownPet"),
          imageUrl: item.imageUrl,
          latitude: item.latitude,
          longitude: item.longitude,
          href: `/dashboard/lost-found/${item.id}`,
          language: item.language,
          status: item.status,
          createdAt: item.createdAt,
        })),
      ...(shelters.data ?? [])
        .map((item) => ({
          id: item.id,
          type: "shelter" as const,
          title: item.title,
          imageUrl: null,
          latitude: item.latitude,
          longitude: item.longitude,
          href: `/dashboard/shelters/${item.id}`,
          language: item.language,
          status: item.status,
          createdAt: item.createdAt,
        })),
    ]

    setItems(mapItems)
    setLoading(false)
  }, [t, te])

  useEffect(() => {
    void loadLocations()
  }, [loadLocations])

  const fetchNearby = useCallback(async (point: MapCoordinates, selectedRadius: number) => {
    setNearbyLoading(true)
    setNearbyError("")
    setLocationHint("")
    const response = await nearbyService.getNearby(point.latitude, point.longitude, selectedRadius)
    if (response.error || !response.data) {
      setNearbyError(response.error ? translateApiError(response.error, te) : t("nearbyError"))
      setNearbyItems(null)
    } else {
      setNearbyItems(response.data)
    }
    setNearbyLoading(false)
  }, [t, te])

  function useMyLocation() {
    setLocationHint("")
    setNearbyError("")
    if (!navigator.geolocation) {
      setLocationHint(t("geolocationUnavailable"))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        setUserLocation(point)
        void fetchNearby(point, radius)
      },
      () => {
        setNearbyItems(null)
        setUserLocation(null)
        setLocationHint(t("geolocationDenied"))
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  function changeRadius(value: string) {
    const nextRadius = Number(value)
    setRadius(nextRadius)
    if (userLocation) void fetchNearby(userLocation, nextRadius)
  }

  const filterMatches = useCallback((item: LocationEntry) => {
    if (filter === "all") return true
    if (filter === "injured") return item.type === "injured"
    if (filter === "shelter") return item.type === "shelter"
    return item.type === "lostFound" && item.status === filter
  }, [filter])

  const nearbyMapItems = useMemo<LocationEntry[] | null>(() => {
    if (!nearbyItems) return null
    return nearbyItems.map((item) => {
      const href = item.type === "injured"
        ? `/dashboard/injured/${item.id}`
        : item.type === "lostFound"
          ? `/dashboard/lost-found/${item.id}`
          : `/dashboard/shelters/${item.id}`
      return { ...item, href }
    })
  }, [nearbyItems])

  const distances = useMemo(
    () => new Map((nearbyMapItems ?? []).map((item) => [`${item.type}:${item.id}`, item.distanceMeters])),
    [nearbyMapItems],
  )

  const mapItems = useMemo<MapLocation[]>(
    () => items
      .filter((item): item is LocationEntry & { latitude: number; longitude: number } =>
        item.latitude !== null && item.longitude !== null,
      )
      .map((item) => ({
        ...item,
        distanceMeters: distances.get(`${item.type}:${item.id}`),
      }))
      .filter(filterMatches),
    [distances, filterMatches, items],
  )

  const listedItems = useMemo(() => {
    const source = nearbyMapItems ?? [...items].sort(
      (a, b) => Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? ""),
    )
    return source.filter(filterMatches)
  }, [filterMatches, items, nearbyMapItems])

  const formatDistance = (meters: number) => format.number(
    meters < 1000 ? meters : meters / 1000,
    {
      style: "unit",
      unit: meters < 1000 ? "meter" : "kilometer",
      unitDisplay: "short",
      maximumFractionDigits: meters < 1000 ? 0 : 1,
    },
  )

  function typeLabel(item: LocationEntry) {
    if (item.type === "lostFound") return t(`types.${item.status === "found" ? "found" : "lost"}`)
    return t(`types.${item.type}`)
  }

  const filterOptions: MapFilter[] = ["all", "injured", "lost", "found", "shelter"]
  const typeLabelForFilter = (value: MapFilter) => value === "all" ? t("filters.all") : t(`types.${value}`)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" className="rounded-full" onClick={useMyLocation} disabled={nearbyLoading}>
            {nearbyLoading
              ? <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
              : <LocateFixed className="mr-2 h-4 w-4" />}
            {t("nearMe")}
          </Button>
          <div className="flex items-center gap-2">
            <label htmlFor="nearby-radius" className="text-sm text-muted-foreground">{t("radius")}</label>
            <Select value={String(radius)} onValueChange={changeRadius}>
              <SelectTrigger id="nearby-radius" className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {radiusOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option < 1000 ? t("meters", { count: option }) : t("kilometers", { count: option / 1000 })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label={t("filters.label")}>
        {filterOptions.map((option) => (
          <Button
            key={option}
            type="button"
            variant={filter === option ? "default" : "outline"}
            size="sm"
            className="rounded-full"
            onClick={() => setFilter(option)}
          >
            {typeLabelForFilter(option)}
          </Button>
        ))}
      </div>

      {locationHint && <p role="status" className="text-sm text-muted-foreground">{locationHint}</p>}
      {nearbyError && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-destructive">{nearbyError}</p>
          {userLocation && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void fetchNearby(userLocation, radius)}
              disabled={nearbyLoading}
            >
              {t("tryAgain")}
            </Button>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-[500px] overflow-hidden rounded-2xl border border-border/60 lg:col-span-2">
          {loading && items.length === 0 ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <LocationsMap markers={mapItems} userLocation={userLocation} radius={radius} />
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">{t("legend.title")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {(["injured", "lost", "found", "shelter"] as const).map((type) => (
                <span key={type} className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: type === "lost"
                        ? getMapMarkerColor("lostFound", "lost")
                        : type === "found"
                          ? getMapMarkerColor("lostFound", "found")
                          : getMapMarkerColor(type, type === "shelter" ? "approved" : undefined),
                    }}
                  />
                  {t(`types.${type}`)}
                </span>
              ))}
            </CardContent>
          </Card>

          {loading ? (
            <Card className="border-border/60">
              <CardContent className="flex flex-col gap-3 p-5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ) : error ? (
            <Card className="border-destructive/20">
              <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                <p role="alert" className="text-sm text-destructive">{error}</p>
                <Button variant="outline" className="rounded-full" onClick={() => void loadLocations()}>
                  {t("tryAgain")}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">
                  {nearbyMapItems
                    ? t("nearbyCount", { count: listedItems.length })
                    : t("allLocationsCount", { count: listedItems.length })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {nearbyLoading ? (
                  <div className="flex flex-col gap-3">
                    {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-12 w-full" />)}
                  </div>
                ) : listedItems.length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <PawPrint className="h-9 w-9 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">
                      {items.length ? t("emptyFiltered") : t("emptyText")}
                    </p>
                  </div>
                ) : (
                  <div className="flex max-h-[440px] flex-col gap-2 overflow-y-auto">
                    {listedItems.map((item) => {
                      const distance = item.distanceMeters ?? distances.get(`${item.type}:${item.id}`)
                      return (
                        <Link
                          key={`${item.type}:${item.id}`}
                          href={item.href ?? "/dashboard/map"}
                          lang={item.language}
                          className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-secondary/70"
                        >
                          <MapPin
                            className="mt-0.5 h-4 w-4 shrink-0"
                            style={{ color: getMapMarkerColor(item.type, item.status) }}
                          />
                          <div className="min-w-0 flex-1">
                            <ContentLanguageText language={item.language}>
                              <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                            </ContentLanguageText>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <Badge variant="secondary" className="rounded-full text-[10px]">{typeLabel(item)}</Badge>
                              {item.status === "pending" && (
                                <Badge variant="outline" className="rounded-full text-[10px]">{t("pendingReview")}</Badge>
                              )}
                              {distance !== undefined && (
                                <span className="text-[11px] text-muted-foreground">
                                  {t("distanceAway", { distance: formatDistance(distance) })}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
