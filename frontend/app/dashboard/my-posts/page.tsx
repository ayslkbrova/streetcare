"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Heart, MapPin, Calendar, MoreHorizontal, Plus } from "lucide-react"
import { AddPostModal } from "@/components/add-post-modal"

const posts = [
  {
    id: 1,
    type: "donation",
    title: "Help Luna get surgery",
    status: "Active",
    raised: "$1,840",
    goal: "$2,500",
    date: "Feb 15, 2026",
    views: 342,
    donors: 28,
  },
  {
    id: 2,
    type: "shelter",
    title: "Community Feeding Station - Brooklyn",
    status: "Active",
    raised: null,
    goal: null,
    date: "Feb 10, 2026",
    views: 156,
    donors: null,
  },
  {
    id: 3,
    type: "donation",
    title: "Winter blankets for street cats",
    status: "Completed",
    raised: "$3,200",
    goal: "$3,000",
    date: "Jan 28, 2026",
    views: 891,
    donors: 64,
  },
  {
    id: 4,
    type: "shelter",
    title: "East Village Dog Rescue Registration",
    status: "Active",
    raised: null,
    goal: null,
    date: "Jan 15, 2026",
    views: 234,
    donors: null,
  },
  {
    id: 5,
    type: "donation",
    title: "Rescue kittens need vaccinations",
    status: "Active",
    raised: "$780",
    goal: "$1,200",
    date: "Feb 20, 2026",
    views: 128,
    donors: 15,
  },
]

export default function MyPostsPage() {
  const [showAddPost, setShowAddPost] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
            My Posts
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage all your shelters and donation campaigns.
          </p>
        </div>
        <Button className="w-fit rounded-full" size="lg" onClick={() => setShowAddPost(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Post
        </Button>
      </div>

      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">All Posts ({posts.length})</CardTitle>
          <CardDescription>Your shelters and donation campaigns in one place.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/dashboard/my-posts/${post.id}`}
                className="flex flex-col gap-3 rounded-xl border border-border/60 p-4 transition-colors hover:bg-secondary/30 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      post.type === "donation"
                        ? "bg-primary/10"
                        : "bg-accent/20"
                    }`}
                  >
                    {post.type === "donation" ? (
                      <Heart className="h-5 w-5 text-primary" />
                    ) : (
                      <MapPin className="h-5 w-5 text-accent" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{post.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {post.date}
                      </span>
                      <span>{post.views} views</span>
                      {post.donors && <span>{post.donors} donors</span>}
                      {post.raised && (
                        <span className="font-medium text-primary">
                          {post.raised} / {post.goal}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant={post.status === "Active" ? "default" : "secondary"}
                    className="rounded-full text-[11px]"
                  >
                    {post.status}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="More options">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <AddPostModal open={showAddPost} onOpenChange={setShowAddPost} />
    </div>
  )
}
