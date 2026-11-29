"use client"

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { authService, updateStoredProfile } from "@/lib/api/auth"
import { uploadImage } from "@/lib/api/uploads"
import { usersService, type UpdateProfileRequest } from "@/lib/api/users"
import { translateApiError } from "@/lib/translate-api-error"
import { LocationPicker } from "@/components/map/location-picker"
import type { MapCoordinates } from "@/components/map/map-types"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { notificationsService, type NotificationSettings } from "@/lib/api/notifications"

type ProfileForm = {
  firstName: string
  lastName: string
  phone: string
  bio: string
  avatar: string
}

const emptyProfile: ProfileForm = {
  firstName: "",
  lastName: "",
  phone: "",
  bio: "",
  avatar: "",
}

export default function SettingsPage() {
  const router = useRouter()
  const t = useTranslations("settings")
  const te = useTranslations("errors")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [profile, setProfile] = useState<ProfileForm>(emptyProfile)
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteConfirmed, setDeleteConfirmed] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    enabled: true,
    latitude: null,
    longitude: null,
    radiusM: 200,
  })
  const [notificationSettingsLoading, setNotificationSettingsLoading] = useState(true)
  const [notificationSettingsSaving, setNotificationSettingsSaving] = useState(false)
  const [notificationSettingsError, setNotificationSettingsError] = useState("")
  const [notificationSettingsMessage, setNotificationSettingsMessage] = useState("")

  useEffect(() => {
    let active = true
    const loadProfile = async () => {
      const response = await usersService.getMe()
      if (!active) return
      if (response.error || !response.data) {
        setError(translateApiError(response.error ?? "", te) || t("loadError"))
      } else {
        const { profile: userProfile, email: userEmail } = response.data
        setProfile({
          firstName: userProfile.firstName ?? "",
          lastName: userProfile.lastName ?? "",
          phone: userProfile.phone ?? "",
          bio: userProfile.bio ?? "",
          avatar: userProfile.avatar ?? "",
        })
        setEmail(userEmail)
        updateStoredProfile({
          firstName: userProfile.firstName ?? "",
          lastName: userProfile.lastName ?? "",
          avatar: userProfile.avatar,
        })
      }
      setLoading(false)
    }

    loadProfile()
    void notificationsService.getSettings().then((response) => {
      if (!active) return
      if (response.error || !response.data) {
        setNotificationSettingsError(t("notificationLoadError"))
      } else {
        setNotificationSettings(response.data)
      }
      setNotificationSettingsLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const handleProfileChange = (field: keyof ProfileForm, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }))
    setError("")
    setMessage("")
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    setMessage("")
    const data: UpdateProfileRequest = {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
      bio: profile.bio,
    }
    if (profile.avatar) data.avatar = profile.avatar

    const response = await usersService.updateMe(data)
    setSaving(false)
    if (response.error || !response.data) {
      setError(translateApiError(response.error ?? "", te) || t("saveError"))
      return
    }
    updateStoredProfile({
      firstName: profile.firstName,
      lastName: profile.lastName,
      avatar: profile.avatar || undefined,
    })
    setMessage(t("saved"))
  }

  const handleSaveNotificationSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setNotificationSettingsSaving(true)
    setNotificationSettingsError("")
    setNotificationSettingsMessage("")
    const response = await notificationsService.updateSettings({
      enabled: notificationSettings.enabled,
      radiusM: notificationSettings.radiusM,
      latitude: notificationSettings.latitude,
      longitude: notificationSettings.longitude,
    })
    setNotificationSettingsSaving(false)
    if (response.error || !response.data) {
      setNotificationSettingsError(t("notificationSaveError"))
      return
    }
    setNotificationSettings(response.data)
    setNotificationSettingsMessage(t("notificationSaved"))
  }

  const notificationLocation: MapCoordinates | null =
    notificationSettings.latitude !== null && notificationSettings.longitude !== null
      ? { latitude: notificationSettings.latitude, longitude: notificationSettings.longitude }
      : null

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setUploading(true)
    setError("")
    setMessage("")
    try {
      const uploaded = await uploadImage(file)
      if (uploaded.error || !uploaded.url) {
        setError(uploaded.error ? translateApiError(uploaded.error, te) : t("uploadError"))
        return
      }

      const avatarUrl = uploaded.url
      const response = await usersService.updateMe({ avatar: avatarUrl })
      if (response.error || !response.data) {
        setError(translateApiError(response.error ?? "", te) || t("photoSaveError"))
        return
      }
      setProfile((current) => ({ ...current, avatar: avatarUrl }))
      updateStoredProfile({
        firstName: profile.firstName,
        lastName: profile.lastName,
        avatar: avatarUrl,
      })
      setMessage(t("saved"))
    } catch (uploadError) {
      setError(uploadError instanceof Error ? translateApiError(uploadError.message, te) : t("uploadError"))
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!deleteConfirmed) {
      setDeleteConfirmed(true)
      setError("")
      return
    }

    setDeleting(true)
    setError("")
    const response = await usersService.deleteMe()
    if (response.error || !response.data) {
      setError(translateApiError(response.error ?? "", te) || t("deleteError"))
      setDeleting(false)
      return
    }
    await authService.logout()
    router.replace("/")
  }

  const initials =
    `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`.toUpperCase() || "?"

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      <div className="flex max-w-2xl flex-col gap-6">
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle>{t("profile")}</CardTitle>
            <CardDescription>{t("profileText")}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-16 w-16 rounded-full" />
                  <Skeleton className="h-9 w-28" />
                </div>
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-9 w-32" />
              </div>
            ) : (
              <form onSubmit={handleSave} className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    {profile.avatar && <AvatarImage src={profile.avatar} alt={t("photoAlt")} />}
                    <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {t("changePhoto")}
                    </Button>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("photoHint")}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="first-name">{t("firstName")}</Label>
                    <Input
                      id="first-name"
                      value={profile.firstName}
                      onChange={(event) => handleProfileChange("firstName", event.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="last-name">{t("lastName")}</Label>
                    <Input
                      id="last-name"
                      value={profile.lastName}
                      onChange={(event) => handleProfileChange("lastName", event.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="phone">{t("phone")}</Label>
                  <Input
                    id="phone"
                    type="tel"
                    maxLength={50}
                    value={profile.phone}
                    onChange={(event) => handleProfileChange("phone", event.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">{t("email")}</Label>
                  <Input id="email" type="email" value={email} disabled />
                  <p className="text-xs text-muted-foreground">{t("emailHint")}</p>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="bio">{t("bio")}</Label>
                  <Textarea
                    id="bio"
                    rows={3}
                    value={profile.bio}
                    onChange={(event) => handleProfileChange("bio", event.target.value)}
                  />
                </div>

                {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
                {message && <p className="text-sm text-primary" role="status">{message}</p>}
                <Button type="submit" className="w-fit rounded-full" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t("save")}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle>{t("notifications")}</CardTitle>
            <CardDescription>{t("notificationsText")}</CardDescription>
          </CardHeader>
          <CardContent>
            {notificationSettingsLoading ? (
              <div className="flex flex-col gap-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            ) : (
              <form onSubmit={handleSaveNotificationSettings} className="flex flex-col gap-5">
                <label className="flex items-center justify-between gap-4 rounded-lg border border-border/60 px-4 py-3">
                  <span>
                    <span className="block text-sm font-medium text-foreground">{t("notificationEnabled")}</span>
                    <span className="block text-xs text-muted-foreground">{t("notificationEnabledText")}</span>
                  </span>
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-primary"
                    checked={notificationSettings.enabled}
                    onChange={(event) => setNotificationSettings((current) => ({ ...current, enabled: event.target.checked }))}
                  />
                </label>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="notification-radius">{t("notificationRadius")}</Label>
                  <Select
                    value={String(notificationSettings.radiusM)}
                    onValueChange={(value) => setNotificationSettings((current) => ({ ...current, radiusM: Number(value) }))}
                  >
                    <SelectTrigger id="notification-radius" className="w-full sm:w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[100, 200, 500, 1000, 5000].map((radius) => (
                        <SelectItem key={radius} value={String(radius)}>
                          {t("meters", { count: radius })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <LocationPicker
                  value={notificationLocation}
                  label={t("notificationLocationLabel")}
                  unsetHint={t("notificationLocationUnset")}
                  onChange={(point) => setNotificationSettings((current) => ({
                    ...current,
                    latitude: point?.latitude ?? null,
                    longitude: point?.longitude ?? null,
                  }))}
                />
                {notificationLocation ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-fit"
                    onClick={() => setNotificationSettings((current) => ({ ...current, latitude: null, longitude: null }))}
                  >
                    {t("clearNotificationLocation")}
                  </Button>
                ) : null}

                {notificationSettingsError && (
                  <p className="text-sm text-destructive" role="alert">{notificationSettingsError}</p>
                )}
                {notificationSettingsMessage && (
                  <p className="text-sm text-primary" role="status">{notificationSettingsMessage}</p>
                )}
                <Button type="submit" className="w-fit rounded-full" disabled={notificationSettingsSaving}>
                  {notificationSettingsSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t("saveNotificationSettings")}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-destructive">{t("danger")}</CardTitle>
            <CardDescription>{t("dangerText")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-3">
            {deleteConfirmed && (
              <>
                <p className="text-sm text-muted-foreground">
                  {t("deleteConfirm")}
                </p>
              </>
            )}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant={deleteConfirmed ? "destructive" : "outline"}
                className={deleteConfirmed ? "rounded-full" : "rounded-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"}
                disabled={deleting}
                onClick={handleDeleteAccount}
              >
                {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {deleteConfirmed ? t("permanentDelete") : t("deleteAccount")}
              </Button>
              {deleteConfirmed && (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  disabled={deleting}
                  onClick={() => setDeleteConfirmed(false)}
                >
                  {t("cancel")}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
