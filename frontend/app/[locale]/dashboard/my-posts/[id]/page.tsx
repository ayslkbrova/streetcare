"use client"

import { type FormEvent, use, useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"
import { ArrowLeft, Calendar, Heart, Loader2, MapPin, PawPrint } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "@/i18n/navigation"
import { useCurrentUser } from "@/hooks/use-current-user"
import { ContentLanguageText } from "@/components/content-language"
import { postsService, type PostResponse } from "@/lib/api/posts"
import { useFormatMoney } from "@/lib/format-money"
import { translateApiError } from "@/lib/translate-api-error"
import { useRelativeTime } from "@/lib/relative-time"

type PostStatus = PostResponse["status"]
const postStatuses: PostStatus[] = ["active", "completed", "closed"]

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const t = useTranslations("posts")
  const enums = useTranslations("enums")
  const te = useTranslations("errors")
  const relativeTime = useRelativeTime()
  const formatMoney = useFormatMoney()
  const router = useRouter()
  const { user, ready: userReady } = useCurrentUser()
  const { id } = use(params)
  const numericId = Number(id)
  const [post, setPost] = useState<PostResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notFound, setNotFound] = useState(false)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [fundingGoal, setFundingGoal] = useState("")
  const [actionError, setActionError] = useState("")
  const [notice, setNotice] = useState("")
  const [actionLoading, setActionLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const loadPost = useCallback(async () => {
    if (!Number.isSafeInteger(numericId) || numericId < 1) {
      setNotFound(true)
      setLoading(false)
      return
    }

    setLoading(true)
    setError("")
    setNotFound(false)
    const response = await postsService.getPostById(numericId)
    if (response.error) {
      if (response.error === "Post not found") setNotFound(true)
      else setError(translateApiError(response.error, te))
    } else if (response.data) {
      setPost(response.data)
      setTitle(response.data.title)
      setDescription(response.data.description)
      setFundingGoal(response.data.fundingGoal == null ? "" : String(response.data.fundingGoal))
    } else {
      setNotFound(true)
    }
    setLoading(false)
  }, [numericId, te])

  useEffect(() => {
    void loadPost()
  }, [loadPost])

  const isOwner = Boolean(
    userReady &&
    user &&
    post &&
    user.id != null &&
    post.userId != null &&
    String(user.id) === String(post.userId),
  )
  const percentage = post?.fundingGoal
    ? Math.min((post.amountRaised / post.fundingGoal) * 100, 100)
    : 0

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!post || actionLoading) return
    setActionLoading(true)
    setActionError("")
    setNotice("")
    const response = await postsService.updatePost(post.id, {
      title: title.trim(),
      description: description.trim(),
      ...(fundingGoal.trim() ? { fundingGoal: Number(fundingGoal) } : {}),
    })
    if (response.data) {
      setPost(response.data)
      setEditing(false)
      setNotice(t("saved"))
    } else {
      setActionError(response.error ? translateApiError(response.error, te) : t("saveError"))
    }
    setActionLoading(false)
  }

  async function changeStatus(value: string) {
    if (!post || actionLoading || !postStatuses.includes(value as PostStatus)) return
    setActionLoading(true)
    setActionError("")
    setNotice("")
    const response = await postsService.updatePost(post.id, { status: value as PostStatus })
    if (response.data) {
      setPost(response.data)
      setNotice(t("saved"))
    } else {
      setActionError(response.error ? translateApiError(response.error, te) : t("saveError"))
    }
    setActionLoading(false)
  }

  async function deletePost() {
    if (!post || actionLoading) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setActionLoading(true)
    setActionError("")
    const response = await postsService.deletePost(post.id)
    if (response.error) {
      setActionError(translateApiError(response.error, te))
      setConfirmDelete(false)
    } else {
      router.push("/dashboard/my-posts")
    }
    setActionLoading(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-5 lg:col-span-2">
            <Skeleton className="aspect-[16/9] w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    )
  }

  if (error || notFound || !post) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <PawPrint className="h-10 w-10 text-muted-foreground" />
        <p role={error ? "alert" : undefined} className={error ? "text-sm text-destructive" : "text-lg text-muted-foreground"}>
          {error || t("notFound")}
        </p>
        {error && (
          <Button variant="outline" className="rounded-full" onClick={() => void loadPost()}>
            {t("tryAgain")}
          </Button>
        )}
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/dashboard/my-posts"><ArrowLeft className="mr-2 h-4 w-4" />{t("back")}</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" size="sm" className="mb-1 -ml-2 w-fit text-muted-foreground" asChild>
        <Link href="/dashboard/my-posts"><ArrowLeft className="mr-2 h-4 w-4" />{t("back")}</Link>
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {editing ? (
            <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} lang={post.language} aria-label={t("titleLabel")} />
          ) : (
            <ContentLanguageText language={post.language}>
              <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">{post.title}</h1>
            </ContentLanguageText>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Badge variant={post.status === "active" ? "default" : "secondary"} className="rounded-full">
              {enums(`status.${post.status}`)}
            </Badge>
            {post.category && (
              <Badge variant="outline" className="rounded-full">
                {enums(`category.${post.category}`)}
              </Badge>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {relativeTime(new Date(post.createdAt))}
            </span>
            {post.location && (
              <ContentLanguageText language={post.language} showBadge={false}>
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{post.location}</span>
              </ContentLanguageText>
            )}
          </div>
        </div>
        {isOwner && (
          <div className="flex flex-wrap items-center gap-2">
            {!editing && (
              <Button variant="outline" className="rounded-full" size="sm" onClick={() => setEditing(true)}>
                {t("edit")}
              </Button>
            )}
            <Select value={post.status} onValueChange={(value) => void changeStatus(value)} disabled={actionLoading}>
              <SelectTrigger className="h-9 w-36 rounded-full" aria-label={t("changeStatus")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {postStatuses.map((status) => (
                  <SelectItem key={status} value={status}>{enums(`status.${status}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="destructive" className="rounded-full" size="sm" onClick={() => void deletePost()} disabled={actionLoading}>
              {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t(confirmDelete ? "confirmDelete" : "delete")}
            </Button>
            {confirmDelete && (
              <Button variant="outline" className="rounded-full" size="sm" onClick={() => setConfirmDelete(false)} disabled={actionLoading}>
                {t("cancel")}
              </Button>
            )}
          </div>
        )}
      </div>

      {editing && (
        <form onSubmit={savePost} className="flex flex-col gap-4 rounded-xl border border-border p-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="post-description">{t("description")}</Label>
            <textarea
              id="post-description"
              required
              minLength={10}
              value={description}
              lang={post.language}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-28 rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col gap-2 sm:max-w-xs">
            <Label htmlFor="post-funding-goal">{t("fundingGoal")}</Label>
            <Input id="post-funding-goal" type="number" min="0" step="1" value={fundingGoal} onChange={(event) => setFundingGoal(event.target.value)} />
          </div>
          {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
          <div className="flex gap-2">
            <Button type="submit" className="rounded-full" disabled={actionLoading}>
              {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("save")}
            </Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => { setEditing(false); setTitle(post.title); setDescription(post.description); setFundingGoal(post.fundingGoal == null ? "" : String(post.fundingGoal)); }}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      )}

      {(actionError || notice) && (
        <p role={actionError ? "alert" : "status"} className={actionError ? "text-sm text-destructive" : "text-sm text-primary"}>
          {actionError || notice}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-secondary/40">
            {post.imageUrl ? (
              <Image src={post.imageUrl} alt={post.title} lang={post.language} fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center"><PawPrint className="h-16 w-16 text-muted-foreground/60" /></div>
            )}
          </div>
          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 text-base font-semibold text-foreground">{t("description")}</h2>
              {editing ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{description}</p>
              ) : (
                <ContentLanguageText language={post.language}>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{post.description}</p>
                </ContentLanguageText>
              )}
            </CardContent>
          </Card>
        </div>

        {post.fundingGoal != null && (
          <Card className="h-fit border-border/60">
            <CardContent className="flex flex-col gap-4 p-5">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">{t("donationCampaign")}</h2>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-bold text-primary font-serif">{formatMoney(post.amountRaised)}</span>
                <span className="text-sm text-muted-foreground">{t("of")} {formatMoney(post.fundingGoal)}</span>
              </div>
              <Progress value={percentage} className="h-3" />
              <p className="text-xs text-muted-foreground">{t("fundedPercent", { percent: Math.round(percentage) })}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
