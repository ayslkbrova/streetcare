"use client"

import { type FormEvent, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { AlertTriangle, ImagePlus, Loader2, MapPin, Phone } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { animalsService, type UrgencyLevel } from "@/lib/api/animals"
import { uploadImage } from "@/lib/api/uploads"
import { translateApiError } from "@/lib/translate-api-error"
import { ContentLanguageSelect } from "@/components/content-language-select"
import { toContentLanguage, type ContentLanguage } from "@/lib/content-language"
import { LocationPicker } from "@/components/map/location-picker"
import type { MapCoordinates } from "@/components/map/map-types"
import { type Species } from "@/lib/api/animals"
import { ImageFilePreview } from "@/components/image-file-preview"

const urgencyOptions: UrgencyLevel[] = ["low", "moderate", "urgent", "critical"]
const speciesOptions: Species[] = ["dog", "cat", "bird", "other"]

export function ReportAnimalModal({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitted?: () => void
}) {
  const t = useTranslations("injured.sharedComponents.reportAnimal")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const locale = useLocale()
  const [animalName, setAnimalName] = useState("")
  const [species, setSpecies] = useState<Species | "">("")
  const [language, setLanguage] = useState<ContentLanguage>(() => toContentLanguage(locale))
  const [condition, setCondition] = useState("")
  const [location, setLocation] = useState("")
  const [point, setPoint] = useState<MapCoordinates | null>(null)
  const [urgency, setUrgency] = useState<UrgencyLevel | "">("")
  const [fundingGoal, setFundingGoal] = useState("")
  const [contactPhone, setContactPhone] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  function resetForm() {
    setAnimalName("")
    setSpecies("")
    setLanguage(toContentLanguage(locale))
    setCondition("")
    setLocation("")
    setPoint(null)
    setUrgency("")
    setFundingGoal("")
    setContactPhone("")
    setImageFile(null)
    setError("")
  }

  function handleClose(value: boolean) {
    onOpenChange(value)
    if (!value) setTimeout(resetForm, 200)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError("")

    try {
      let imageUrl: string | undefined
      if (imageFile) {
        const upload = await uploadImage(imageFile)
        if (!upload.url) {
          setError(t("uploadError"))
          return
        }
        imageUrl = upload.url
      }

      const response = await animalsService.createInjuredAnimal({
        ...(animalName.trim() ? { animalName: animalName.trim() } : {}),
        ...(species ? { species } : {}),
        language,
        condition: condition.trim(),
        location: location.trim(),
        ...(point ? { latitude: point.latitude, longitude: point.longitude } : {}),
        ...(urgency ? { urgencyLevel: urgency } : {}),
        ...(fundingGoal.trim() ? { fundingGoal: Number(fundingGoal) } : {}),
        ...(contactPhone.trim() ? { contactPhone: contactPhone.trim() } : {}),
        ...(imageUrl ? { imageUrl } : {}),
      })

      if (response.error || !response.data) {
        setError(response.error ? translateApiError(response.error, te) : t("submitError"))
        return
      }

      onSubmitted?.()
      handleClose(false)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? translateApiError(submitError.message, te)
          : t("submitError"),
      )
    } finally {
      setSubmitting(false)
    }
  }

  function handleUrgencyChange(value: string) {
    if (urgencyOptions.includes(value as UrgencyLevel)) setUrgency(value as UrgencyLevel)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[540px]">
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <DialogTitle className="font-serif text-xl">{t("title")}</DialogTitle>
                <DialogDescription>{t("description")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto py-4 pr-1">
            <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="animal-name">{t("animalName")}</Label>
                <Input
                  id="animal-name"
                  value={animalName}
                  onChange={(event) => setAnimalName(event.target.value)}
                  placeholder={t("animalNamePlaceholder")}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="animal-species">{t("species")}</Label>
                <Select value={species} onValueChange={(value) => {
                  if (speciesOptions.includes(value as Species)) setSpecies(value as Species)
                }}>
                  <SelectTrigger id="animal-species" className="w-full">
                    <SelectValue placeholder={t("selectSpecies")} />
                  </SelectTrigger>
                  <SelectContent>
                    {speciesOptions.map((value) => (
                      <SelectItem key={value} value={value}>{enums(`species.${value}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="animal-condition">{t("condition")}</Label>
              <Textarea
                id="animal-condition"
                required
                minLength={5}
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
                placeholder={t("conditionPlaceholder")}
                className="min-h-20"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="animal-location">
                <MapPin className="mr-1.5 inline h-3.5 w-3.5" />
                {t("location")}
              </Label>
              <Input
                id="animal-location"
                required
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder={t("locationPlaceholder")}
              />
            </div>

            <LocationPicker value={point} onChange={setPoint} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="animal-urgency">{t("urgencyLevel")}</Label>
                <Select value={urgency} onValueChange={handleUrgencyChange}>
                  <SelectTrigger id="animal-urgency" className="w-full">
                    <SelectValue placeholder={t("selectUrgency")} />
                  </SelectTrigger>
                  <SelectContent>
                    {urgencyOptions.map((value) => (
                      <SelectItem key={value} value={value}>{enums(`urgency.${value}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="animal-goal">{t("fundingGoal")}</Label>
                <Input
                  id="animal-goal"
                  type="number"
                  min="0"
                  step="1"
                  value={fundingGoal}
                  onChange={(event) => setFundingGoal(event.target.value)}
                  placeholder={t("amountPlaceholder")}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="animal-contact">
                <Phone className="mr-1.5 inline h-3.5 w-3.5" />
                {t("contactNumber")}
              </Label>
              <Input
                id="animal-contact"
                type="tel"
                value={contactPhone}
                onChange={(event) => setContactPhone(event.target.value)}
                placeholder={t("phonePlaceholder")}
              />
            </div>

            <ContentLanguageSelect id="animal-language" value={language} onValueChange={setLanguage} />

            <div className="flex flex-col gap-2">
              <Label>{t("photo")}</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
              />
              {imageFile ? (
                <ImageFilePreview
                  file={imageFile}
                  onRemove={() => {
                    setImageFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ""
                  }}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-24 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <ImagePlus className="h-5 w-5" />
                  {t("upload")}
                </button>
              )}
              <span className="text-[11px] text-muted-foreground">{t("fileLimit")}</span>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            </div>
          </div>

          <DialogFooter className="shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleClose(false)}
              className="rounded-full"
              disabled={submitting}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" className="rounded-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <AlertTriangle className="mr-2 h-4 w-4" />
              {t("submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
