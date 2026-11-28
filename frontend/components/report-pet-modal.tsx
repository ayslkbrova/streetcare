"use client"

import { type FormEvent, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { ImagePlus, Loader2, Search, Eye } from "lucide-react"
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
import { animalsService } from "@/lib/api/animals"
import { uploadImage } from "@/lib/api/uploads"
import { translateApiError } from "@/lib/translate-api-error"
import { ContentLanguageSelect } from "@/components/content-language-select"
import { toContentLanguage, type ContentLanguage } from "@/lib/content-language"
import { type Species } from "@/lib/api/animals"
import { LocationPicker } from "@/components/map/location-picker"
import type { MapCoordinates } from "@/components/map/map-types"
import { ImageFilePreview } from "@/components/image-file-preview"

export function ReportPetModal({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitted?: () => void
}) {
  const t = useTranslations("lostFound.sharedComponents.reportPet")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const locale = useLocale()
  const [reportType, setReportType] = useState<"lost" | "found" | null>(null)
  const [species, setSpecies] = useState<Species | "">("")
  const [language, setLanguage] = useState<ContentLanguage>(() => toContentLanguage(locale))
  const [petName, setPetName] = useState("")
  const [breed, setBreed] = useState("")
  const [location, setLocation] = useState("")
  const [point, setPoint] = useState<MapCoordinates | null>(null)
  const [description, setDescription] = useState("")
  const [contactPhone, setContactPhone] = useState("")
  const [reward, setReward] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  function resetForm() {
    setReportType(null)
    setSpecies("")
    setLanguage(toContentLanguage(locale))
    setPetName("")
    setBreed("")
    setLocation("")
    setPoint(null)
    setDescription("")
    setContactPhone("")
    setReward("")
    setImageFile(null)
    setError("")
  }

  function handleClose(value: boolean) {
    onOpenChange(value)
    if (!value) setTimeout(resetForm, 200)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!reportType || submitting) return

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

      const response = await animalsService.createLostFoundAnimal({
        status: reportType,
        ...(petName.trim() ? { petName: petName.trim() } : {}),
        ...(species ? { species } : {}),
        language,
        ...(breed.trim() ? { breed: breed.trim() } : {}),
        location: location.trim(),
        ...(point ? { latitude: point.latitude, longitude: point.longitude } : {}),
        description: description.trim(),
        ...(contactPhone.trim() ? { contactPhone: contactPhone.trim() } : {}),
        ...(reportType === "lost" && reward.trim()
          ? { reward: Number(reward) }
          : {}),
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

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[540px]">
        {!reportType ? (
          <>
            <DialogHeader className="shrink-0">
              <DialogTitle className="font-serif text-xl">{t("title")}</DialogTitle>
              <DialogDescription>{t("chooseType")}</DialogDescription>
            </DialogHeader>
            <div className="min-h-0 flex-1 overflow-y-auto py-2">
              <div className="flex flex-col gap-3">
              {(["lost", "found"] as const).map((type) => {
                const Icon = type === "lost" ? Search : Eye
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setReportType(type)}
                    className="flex items-start gap-4 rounded-xl border border-border p-4 text-left transition-all hover:border-primary/40 hover:bg-primary/5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {t(type === "lost" ? "lostOption" : "foundOption")}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {t(type === "lost" ? "lostDescription" : "foundDescription")}
                      </p>
                    </div>
                  </button>
                )
              })}
              </div>
            </div>
            <DialogFooter className="shrink-0">
              <Button variant="outline" onClick={() => handleClose(false)} className="rounded-full">
                {t("cancel")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <DialogHeader className="shrink-0">
              <DialogTitle className="font-serif text-xl">
                {t(reportType === "lost" ? "reportLostTitle" : "reportFoundTitle")}
              </DialogTitle>
              <DialogDescription>
                {t(reportType === "lost" ? "reportLostDescription" : "reportFoundDescription")}
              </DialogDescription>
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto py-4 pr-1">
              <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="pet-name">
                  {t(reportType === "lost" ? "petName" : "nameIfKnown")}
                </Label>
                <Input
                  id="pet-name"
                  value={petName}
                  onChange={(event) => setPetName(event.target.value)}
                  placeholder={t("petNamePlaceholder")}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="pet-species">{t("species")}</Label>
                  <Select value={species} onValueChange={(value) => {
                    if (["dog", "cat", "bird", "other"].includes(value)) setSpecies(value as Species)
                  }}>
                    <SelectTrigger id="pet-species" className="w-full">
                      <SelectValue placeholder={t("selectSpecies")} />
                    </SelectTrigger>
                    <SelectContent>
                      {(["dog", "cat", "bird", "other"] as const).map((value) => (
                        <SelectItem key={value} value={value}>
                          {enums(`species.${value}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="pet-breed">{t("breed")}</Label>
                  <Input
                    id="pet-breed"
                    value={breed}
                    onChange={(event) => setBreed(event.target.value)}
                    placeholder={t("breedPlaceholder")}
                  />
                </div>
              </div>

              <LocationPicker value={point} onChange={setPoint} />

              <div className="flex flex-col gap-2">
                <Label htmlFor="pet-location">
                  {t(reportType === "lost" ? "lastSeen" : "whereFound")}
                </Label>
                <Input
                  id="pet-location"
                  required
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder={t("locationPlaceholder")}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="pet-description">{t("description")}</Label>
                <Textarea
                  id="pet-description"
                  required
                  minLength={5}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={t(reportType === "lost" ? "lostDetailsPlaceholder" : "foundDetailsPlaceholder")}
                  className="min-h-20"
                />
              </div>

              <ContentLanguageSelect id="pet-language" value={language} onValueChange={setLanguage} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="pet-contact">{t("contactNumber")}</Label>
                  <Input
                    id="pet-contact"
                    type="tel"
                    value={contactPhone}
                    onChange={(event) => setContactPhone(event.target.value)}
                    placeholder={t("phonePlaceholder")}
                  />
                </div>
                {reportType === "lost" && (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="pet-reward">{t("reward")}</Label>
                    <Input
                      id="pet-reward"
                      type="number"
                      min="0"
                      step="1"
                      value={reward}
                      onChange={(event) => setReward(event.target.value)}
                      placeholder={t("rewardPlaceholder")}
                    />
                  </div>
                )}
              </div>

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
                onClick={() => setReportType(null)}
                className="rounded-full"
                disabled={submitting}
              >
                {t("back")}
              </Button>
              <Button type="submit" className="rounded-full" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t(reportType === "lost" ? "submitLost" : "submitFound")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
