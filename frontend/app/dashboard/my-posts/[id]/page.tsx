"use client"

import { use } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Heart,
  MapPin,
  ArrowLeft,
  Calendar,
  Eye,
  Users,
  Share2,
  Edit,
} from "lucide-react"

const posts: Record<string, {
  id: number
  type: string
  title: string
  status: string
  raised: string | null
  goal: string | null
  date: string
  views: number
  donors: number | null
  description: string
  location: string
  percentage: number | null
}> = {
  "1": {
    id: 1,
    type: "donation",
    title: "Help Luna get surgery",
    status: "Active",
    raised: "$1,840",
    goal: "$2,500",
    date: "Feb 15, 2026",
    views: 342,
    donors: 28,
    description:
      "Luna is a sweet tabby cat found with a broken leg near Oak Street, Brooklyn. She needs surgery as soon as possible to prevent permanent damage. All donations will go directly towards her veterinary care, surgery, and post-operative recovery. Thank you for your support!",
    location: "Oak Street, Brooklyn",
    percentage: 73.6,
  },
  "2": {
    id: 2,
    type: "shelter",
    title: "Community Feeding Station - Brooklyn",
    status: "Active",
    raised: null,
    goal: null,
    date: "Feb 10, 2026",
    views: 156,
    donors: null,
    description:
      "A new community feeding station has been set up in the Prospect Park area. The station is stocked daily with food and fresh water for stray cats and dogs in the neighborhood. Volunteers are welcome to help maintain the station and ensure it stays clean and stocked.",
    location: "Prospect Park, Brooklyn",
    percentage: null,
  },
  "3": {
    id: 3,
    type: "donation",
    title: "Winter blankets for street cats",
    status: "Completed",
    raised: "$3,200",
    goal: "$3,000",
    date: "Jan 28, 2026",
    views: 891,
    donors: 64,
    description:
      "This campaign successfully raised funds to purchase warm blankets and insulated shelters for street cats during the harsh winter months. Thanks to the generous support of 64 donors, we were able to provide warmth to over 50 cats across Brooklyn and Manhattan. The campaign exceeded its goal!",
    location: "Brooklyn & Manhattan",
    percentage: 100,
  },
  "4": {
    id: 4,
    type: "shelter",
    title: "East Village Dog Rescue Registration",
    status: "Active",
    raised: null,
    goal: null,
    date: "Jan 15, 2026",
    views: 234,
    donors: null,
    description:
      "Registering the East Village Dog Rescue shelter location. This shelter provides temporary housing, food, and medical care for rescued dogs in the East Village area. The shelter can house up to 15 dogs at a time and is staffed by dedicated volunteers.",
    location: "East Village, Manhattan",
    percentage: null,
  },
  "5": {
    id: 5,
    type: "donation",
    title: "Rescue kittens need vaccinations",
    status: "Active",
    raised: "$780",
    goal: "$1,200",
    date: "Feb 20, 2026",
    views: 128,
    donors: 15,
    description:
      "A litter of 5 kittens was rescued from an abandoned building in Greenpoint. They all need a full course of vaccinations, deworming, and health check-ups before they can be placed in foster homes. Each kitten's veterinary care costs approximately $240. Your donation will help give these little ones a healthy start in life.",
    location: "Greenpoint, Brooklyn",
    percentage: 65,
  },
}

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const post = posts[id]

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-lg text-muted-foreground">Post not found.</p>
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/dashboard/my-posts">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Posts
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground" asChild>
          <Link href="/dashboard/my-posts">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Posts
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
              {post.title}
            </h1>
            <Badge
              variant={post.status === "Active" ? "default" : "secondary"}
              className="rounded-full"
            >
              {post.status}
            </Badge>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Badge variant="outline" className="rounded-full text-xs">
              {post.type === "donation" ? (
                <>
                  <Heart className="mr-1 h-3 w-3" />
                  Donation Campaign
                </>
              ) : (
                <>
                  <MapPin className="mr-1 h-3 w-3" />
                  Shelter Location
                </>
              )}
            </Badge>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {post.date}
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {post.location}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-full" size="sm">
            <Edit className="mr-2 h-4 w-4" />
            Edit Post
          </Button>
          <Button variant="outline" className="rounded-full" size="sm">
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 text-base font-semibold text-foreground">Description</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {post.description}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right column - Stats */}
        <div className="flex flex-col gap-4">
          {/* Stats card */}
          <Card className="border-border/60">
            <CardContent className="flex flex-col gap-4 p-5">
              <h2 className="text-base font-semibold text-foreground">Statistics</h2>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 rounded-xl bg-secondary/50 p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Eye className="h-3.5 w-3.5" />
                    Views
                  </div>
                  <p className="text-lg font-bold text-foreground font-serif">{post.views}</p>
                </div>
                {post.donors && (
                  <div className="flex flex-col gap-1 rounded-xl bg-secondary/50 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      Donors
                    </div>
                    <p className="text-lg font-bold text-foreground font-serif">{post.donors}</p>
                  </div>
                )}
              </div>

              {post.type === "donation" && post.raised && post.goal && (
                <div>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-xl font-bold text-primary font-serif">
                      {post.raised}
                    </span>
                    <span className="text-sm text-muted-foreground">of {post.goal}</span>
                  </div>
                  <Progress value={post.percentage ?? 0} className="h-3" />
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {Math.round(post.percentage ?? 0)}% funded
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
