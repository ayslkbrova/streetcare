"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  MapPin,
  AlertTriangle,
  Search,
  DollarSign,
  PlusCircle,
  PawPrint,
  ArrowUpRight,
  Heart,
  Clock,
} from "lucide-react"
import { AddPostModal } from "@/components/add-post-modal"
import { ReportPetModal } from "@/components/report-pet-modal"
import { ReportAnimalModal } from "@/components/report-animal-modal"

const stats = [
  {
    label: "Active Shelter Spots",
    value: "12",
    change: "+3 this week",
    icon: MapPin,
    color: "bg-primary/10 text-primary",
  },
  {
    label: "Animals Needing Help",
    value: "8",
    change: "2 urgent",
    icon: AlertTriangle,
    color: "bg-destructive/10 text-destructive",
  },
  {
    label: "Lost Pet Reports",
    value: "5",
    change: "1 found today",
    icon: Search,
    color: "bg-accent/20 text-accent-foreground",
  },
  {
    label: "Total Donations Raised",
    value: "$14,280",
    change: "+$1,200 this month",
    icon: DollarSign,
    color: "bg-primary/10 text-primary",
  },
]

const recentActivity = [
  {
    id: 1,
    title: "Help Luna get surgery",
    type: "donation",
    raised: "$1,840",
    goal: "$2,500",
    time: "2 hours ago",
    href: "/dashboard/my-posts/1",
  },
  {
    id: 2,
    title: "Winter blankets for street cats",
    type: "donation",
    raised: "$3,200",
    goal: "$3,000",
    time: "5 hours ago",
    href: "/dashboard/my-posts/3",
  },
  {
    id: 3,
    title: "Feeding station at Riverside Park",
    type: "shelter",
    raised: null,
    goal: null,
    time: "1 day ago",
    href: "/dashboard/my-posts/2",
  },
  {
    id: 4,
    title: "Injured tabby cat near Oak Street",
    type: "injured",
    raised: null,
    goal: null,
    time: "2 days ago",
    href: "/dashboard/injured/1",
  },
]

const quickActions = [
  {
    label: "Add Shelter Location",
    href: "/dashboard/add-shelter",
    icon: MapPin,
    description: "Register a new shelter or feeding station",
  },
  {
    label: "Report Injured Animal",
    href: "/dashboard/injured",
    icon: AlertTriangle,
    description: "Alert the community about an animal in need",
  },
  {
    label: "Report Lost Pet",
    href: "/dashboard/lost-found",
    icon: Search,
    description: "Help reunite a lost pet with its owner",
  },
]

export default function DashboardPage() {
  const [showAddPost, setShowAddPost] = useState(false)
  const [showReportPet, setShowReportPet] = useState(false)
  const [showReportAnimal, setShowReportAnimal] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your community impact and recent activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => setShowReportPet(true)}>
            <Search className="mr-2 h-4 w-4" />
            Report Pet
          </Button>
          <Button className="rounded-full" onClick={() => setShowAddPost(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Post
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-border/60">
            <CardContent className="flex items-center gap-4 p-5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <stat.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold text-foreground font-serif">
                  {stat.value}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-0.5 truncate text-xs font-medium text-primary">
                  {stat.change}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activity */}
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Activity
            </CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" asChild>
              <Link href="/dashboard/my-posts">
                View all
                <ArrowUpRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {recentActivity.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center gap-4 rounded-xl border border-border/60 p-4 transition-colors hover:bg-secondary/50 hover:shadow-sm"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      item.type === "donation"
                        ? "bg-primary/10"
                        : item.type === "injured"
                          ? "bg-destructive/10"
                          : "bg-accent/20"
                    }`}
                  >
                    {item.type === "donation" ? (
                      <Heart className="h-5 w-5 text-primary" />
                    ) : item.type === "injured" ? (
                      <PawPrint className="h-5 w-5 text-destructive" />
                    ) : (
                      <MapPin className="h-5 w-5 text-accent" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {item.time}
                      {item.raised && (
                        <>
                          <span className="text-border">|</span>
                          <span className="font-medium text-primary">
                            {item.raised}
                          </span>
                          <span>of {item.goal}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant={item.type === "donation" ? "default" : "secondary"}
                    className="shrink-0 rounded-full text-[11px]"
                  >
                    {item.type === "donation"
                      ? "Donation"
                      : item.type === "injured"
                        ? "Injured"
                        : "Shelter"}
                  </Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {quickActions.map((action) => {
                const isModal = action.label === "Report Injured Animal"
                const content = (
                  <>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                      <action.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {action.label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {action.description}
                      </p>
                    </div>
                    <PlusCircle className="ml-auto h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </>
                )

                if (isModal) {
                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => setShowReportAnimal(true)}
                      className="group flex items-start gap-3 rounded-xl border border-border/60 p-4 text-left transition-colors hover:border-primary/30 hover:bg-primary/5"
                    >
                      {content}
                    </button>
                  )
                }

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex items-start gap-3 rounded-xl border border-border/60 p-4 transition-colors hover:border-primary/30 hover:bg-primary/5"
                  >
                    {content}
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <AddPostModal open={showAddPost} onOpenChange={setShowAddPost} />
      <ReportPetModal open={showReportPet} onOpenChange={setShowReportPet} />
      <ReportAnimalModal open={showReportAnimal} onOpenChange={setShowReportAnimal} />
    </div>
  )
}
