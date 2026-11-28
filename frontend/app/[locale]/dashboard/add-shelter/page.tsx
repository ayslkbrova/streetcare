"use client"

import { type FormEvent, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { MapPin } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { sheltersService, type ShelterType } from "@/lib/api/shelters"
import { translateApiError } from "@/lib/translate-api-error"
import { ContentLanguageSelect } from "@/components/content-language-select"
import { toContentLanguage, type ContentLanguage } from "@/lib/content-language"
import { LocationPicker } from "@/components/map/location-picker"
import type { MapCoordinates } from "@/components/map/map-types"

const shelterTypes: ShelterType[] = ["shelter", "feeding", "colony"]

export default function AddShelterPage() {
  const t = useTranslations("shelter")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const locale = useLocale()
  const [title, setTitle] = useState("")
  const [address, setAddress] = useState("")
  const [point, setPoint] = useState<MapCoordinates | null>(null)
  const [type, setType] = useState<ShelterType>("shelter")
  const [language, setLanguage] = useState<ContentLanguage>(() => toContentLanguage(locale))
  const [phone, setPhone] = useState("")
  const [workingHours, setWorkingHours] = useState("")
  const [description, setDescription] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError("")
    const response = await sheltersService.createShelter({
      title: title.trim(),
      address: address.trim(),
      ...(point ? { latitude: point.latitude, longitude: point.longitude } : {}),
      language,
      type,
      ...(phone.trim() ? { phone: phone.trim() } : {}),
      ...(workingHours.trim() ? { workingHours: workingHours.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
    })
    if (response.error || !response.data) {
      setError(response.error ? translateApiError(response.error, te) : t("submitError"))
    } else {
      setSubmitted(true)
      setTitle("")
      setAddress("")
      setPoint(null)
      setType("shelter")
      setPhone("")
      setWorkingHours("")
      setDescription("")
    }
    setSubmitting(false)
  }

  function typeLabel(value: ShelterType) {
    return enums(`shelterType.${value}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("details")}</CardTitle>
            <CardDescription>{t("detailsText")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="shelter-title">{t("name")}</Label>
                <Input
                  id="shelter-title"
                  required
                  minLength={2}
                  maxLength={200}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={t("namePlaceholder")}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="shelter-address">{t("address")}</Label>
                  <Input
                    id="shelter-address"
                    required
                    minLength={3}
                    maxLength={255}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder={t("addressPlaceholder")}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="shelter-type">{t("type")}</Label>
                  <Select value={type} onValueChange={(value) => setType(value as ShelterType)}>
                    <SelectTrigger id="shelter-type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {shelterTypes.map((value) => (
                        <SelectItem key={value} value={value}>{typeLabel(value)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <LocationPicker value={point} onChange={setPoint} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="shelter-phone">{t("phone")}</Label>
                  <Input
                    id="shelter-phone"
                    type="tel"
                    maxLength={50}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder={t("phonePlaceholder")}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="shelter-hours">{t("hours")}</Label>
                  <Input
                    id="shelter-hours"
                    maxLength={100}
                    value={workingHours}
                    onChange={(event) => setWorkingHours(event.target.value)}
                    placeholder={t("hoursPlaceholder")}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="shelter-description">{t("description")}</Label>
                <Textarea
                  id="shelter-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={t("descriptionPlaceholder")}
                  className="min-h-24"
                />
              </div>

              <ContentLanguageSelect id="shelter-language" value={language} onValueChange={setLanguage} />

              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              {submitted && (
                <p role="status" className="text-sm font-medium text-primary">{t("sentForReview")}</p>
              )}
              <Button type="submit" className="w-fit rounded-full" size="lg" disabled={submitting}>
                {t(submitting ? "submitting" : "submit")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">{t("tips")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
              {(["tip1", "tip2", "tip3", "tip4"] as const).map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t(tip)}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
