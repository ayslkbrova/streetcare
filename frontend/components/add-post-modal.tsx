"use client"

import { type FormEvent, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { AlertTriangle, Heart, ImagePlus, Loader2, MapPin } from "lucide-react"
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
import { ReportAnimalModal } from "@/components/report-animal-modal"
import { postsService, type PostCategory } from "@/lib/api/posts"
import { sheltersService, type ShelterType } from "@/lib/api/shelters"
import { uploadImage } from "@/lib/api/uploads"
import { translateApiError } from "@/lib/translate-api-error"
import { ContentLanguageSelect } from "@/components/content-language-select"
import { toContentLanguage, type ContentLanguage } from "@/lib/content-language"
import { LocationPicker } from "@/components/map/location-picker"
import type { MapCoordinates } from "@/components/map/map-types"
import { ImageFilePreview } from "@/components/image-file-preview"

const postTypes = [
  { value: "donation", icon: Heart },
  { value: "shelter", icon: MapPin },
  { value: "injured", icon: AlertTriangle },
] as const

const campaignCategories: PostCategory[] = ["medical", "food", "shelter", "sterilization", "other"]
const shelterTypes: ShelterType[] = ["shelter", "feeding", "colony"]

export function AddPostModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}) {
  const t = useTranslations("posts.sharedComponents.addPost")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const locale = useLocale()
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedType, setSelectedType] = useState<"donation" | "shelter" | "injured" | null>(null)
  const [showInjuredForm, setShowInjuredForm] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [point, setPoint] = useState<MapCoordinates | null>(null)
  const [fundingGoal, setFundingGoal] = useState("")
  const [category, setCategory] = useState<PostCategory | "">("")
  const [language, setLanguage] = useState<ContentLanguage>(() => toContentLanguage(locale))
  const [shelterType, setShelterType] = useState<ShelterType>("shelter")
  const [phone, setPhone] = useState("")
  const [workingHours, setWorkingHours] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  function resetForm() {
    setStep(1)
    setSelectedType(null)
    setTitle("")
    setDescription("")
    setLocation("")
    setPoint(null)
    setFundingGoal("")
    setCategory("")
    setLanguage(toContentLanguage(locale))
    setShelterType("shelter")
    setPhone("")
    setWorkingHours("")
    setImageFile(null)
    setError("")
    setSuccess("")
  }

  function handleClose(value: boolean) {
    onOpenChange(value)
    if (!value) setTimeout(resetForm, 200)
  }

  function continueToForm() {
    if (selectedType === "injured") {
      handleClose(false)
      setTimeout(() => setShowInjuredForm(true), 250)
      return
    }
    if (selectedType === "donation" || selectedType === "shelter") setStep(2)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedType || selectedType === "injured" || submitting) return
    if (selectedType === "donation" && !category) {
      setError(t("selectCategory"))
      return
    }
    setSubmitting(true)
    setError("")

    try {
      if (selectedType === "shelter") {
        const response = await sheltersService.createShelter({
          title: title.trim(),
          address: location.trim(),
          ...(point ? { latitude: point.latitude, longitude: point.longitude } : {}),
          language,
          type: shelterType,
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          ...(workingHours.trim() ? { workingHours: workingHours.trim() } : {}),
          ...(description.trim() ? { description: description.trim() } : {}),
        })
        if (response.error || !response.data) {
          setError(response.error ? translateApiError(response.error, te) : t("submitError"))
          return
        }
        onCreated?.()
        setSuccess(t("sentForReview"))
        return
      }

      let imageUrl: string | undefined
      if (imageFile) {
        const upload = await uploadImage(imageFile)
        if (!upload.url) {
          setError(t("uploadError"))
          return
        }
        imageUrl = upload.url
      }

      const response = await postsService.createPost({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        ...(point ? { latitude: point.latitude, longitude: point.longitude } : {}),
        fundingGoal: Number(fundingGoal),
        category: category as PostCategory,
        language,
        ...(imageUrl ? { imageUrl } : {}),
      })
      if (response.error || !response.data) {
        setError(response.error ? translateApiError(response.error, te) : t("submitError"))
        return
      }
      onCreated?.()
      setSuccess(t("created"))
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
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[540px]">
          {success ? (
            <>
              <DialogHeader className="shrink-0">
                <DialogTitle className="font-serif text-xl">{success}</DialogTitle>
                {selectedType === "shelter" && (
                  <DialogDescription>{t("reviewDescription")}</DialogDescription>
                )}
              </DialogHeader>
              <DialogFooter>
                <Button className="rounded-full" onClick={() => handleClose(false)}>
                  {t("done")}
                </Button>
              </DialogFooter>
            </>
          ) : step === 1 ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl">{t("title")}</DialogTitle>
                <DialogDescription>{t("chooseType")}</DialogDescription>
              </DialogHeader>

              <div className="min-h-0 flex-1 overflow-y-auto py-2">
                <div className="flex flex-col gap-3">
                {postTypes.map((type) => {
                  const isSelected = selectedType === type.value
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setSelectedType(type.value)}
                      className={`flex items-start gap-4 rounded-xl border p-4 text-left transition-all ${
                        isSelected
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-border hover:border-primary/30 hover:bg-secondary/50"
                      }`}
                    >
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isSelected ? "bg-primary/15" : "bg-secondary"}`}>
                        <type.icon className={`h-5 w-5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-medium ${isSelected ? "text-primary" : "text-foreground"}`}>
                          {t(`types.${type.value}.label`)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {t(`types.${type.value}.description`)}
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
                <Button disabled={!selectedType} onClick={continueToForm} className="rounded-full">
                  {t("continue")}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <DialogHeader className="shrink-0">
                <DialogTitle className="font-serif text-xl">
                  {t(selectedType === "donation" ? "newDonation" : "newShelter")}
                </DialogTitle>
                <DialogDescription>{t("formDescription")}</DialogDescription>
              </DialogHeader>

              <div className="min-h-0 flex-1 overflow-y-auto py-4 pr-1">
                <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="post-title">{t("titleLabel")}</Label>
                  <Input
                    id="post-title"
                    required
                    minLength={selectedType === "donation" ? 3 : 2}
                    maxLength={200}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder={t(selectedType === "donation" ? "titlePlaceholderDonation" : "titlePlaceholderShelter")}
                  />
                </div>

                {selectedType === "donation" ? (
                  <>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="post-description">{t("descriptionLabel")}</Label>
                      <Textarea
                        id="post-description"
                        required
                        minLength={10}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder={t("descriptionPlaceholder")}
                        className="min-h-24"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="post-location">{t("locationLabel")}</Label>
                        <Input
                          id="post-location"
                          value={location}
                          onChange={(event) => setLocation(event.target.value)}
                          placeholder={t("locationPlaceholder")}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="post-goal">{t("fundingGoal")}</Label>
                        <Input
                          id="post-goal"
                          type="number"
                          min="0"
                          step="1"
                          required
                          value={fundingGoal}
                          onChange={(event) => setFundingGoal(event.target.value)}
                          placeholder={t("amountPlaceholder")}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="post-category">{t("category")}</Label>
                      <Select value={category} onValueChange={(value) => {
                        if (campaignCategories.includes(value as PostCategory)) setCategory(value as PostCategory)
                      }} required>
                        <SelectTrigger id="post-category" className="w-full">
                          <SelectValue placeholder={t("selectCategory")} />
                        </SelectTrigger>
                        <SelectContent>
                          {campaignCategories.map((value) => (
                            <SelectItem key={value} value={value}>{enums(`category.${value}`)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                          className="flex h-20 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm text-muted-foreground hover:border-primary/40 hover:bg-primary/5"
                        >
                          <ImagePlus className="h-5 w-5" />
                          {t("upload")}
                        </button>
                      )}
                      <span className="text-[11px] text-muted-foreground">{t("fileLimit")}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="shelter-address">{t("address")}</Label>
                        <Input
                          id="shelter-address"
                          required
                          minLength={3}
                          maxLength={255}
                          value={location}
                          onChange={(event) => setLocation(event.target.value)}
                          placeholder={t("locationPlaceholder")}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="shelter-type">{t("shelterType")}</Label>
                        <Select value={shelterType} onValueChange={(value) => setShelterType(value as ShelterType)}>
                          <SelectTrigger id="shelter-type" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {shelterTypes.map((value) => (
                              <SelectItem key={value} value={value}>{enums(`shelterType.${value}`)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="shelter-phone">{t("phone")}</Label>
                        <Input id="shelter-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={t("phonePlaceholder")} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="shelter-hours">{t("hours")}</Label>
                        <Input id="shelter-hours" value={workingHours} onChange={(event) => setWorkingHours(event.target.value)} placeholder={t("hoursPlaceholder")} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="shelter-description">{t("descriptionLabel")}</Label>
                      <Textarea
                        id="shelter-description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder={t("descriptionPlaceholder")}
                        className="min-h-24"
                      />
                    </div>
                  </>
                )}

                <LocationPicker value={point} onChange={setPoint} />

                <ContentLanguageSelect id="post-language" value={language} onValueChange={setLanguage} />

                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                </div>
              </div>

              <DialogFooter className="shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="rounded-full"
                  disabled={submitting}
                >
                  {t("back")}
                </Button>
                <Button type="submit" className="rounded-full" disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t("publish")}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ReportAnimalModal
        open={showInjuredForm}
        onOpenChange={setShowInjuredForm}
        onSubmitted={() => onCreated?.()}
      />
    </>
  )
}
