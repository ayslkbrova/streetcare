"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "@/i18n/navigation"
import { Loader2 } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardHeader } from "@/components/dashboard-header"
import { apiClient } from "@/lib/api-client"
import { usersService } from "@/lib/api/users"
import { updateStoredProfile } from "@/lib/api/auth"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const profileRequestStarted = useRef(false)

  useEffect(() => {
    if (!apiClient.getToken()) {
      router.replace("/login")
      return
    }
    setAuthChecked(true)

    if (!profileRequestStarted.current) {
      profileRequestStarted.current = true
      void usersService.getMe().then(({ data, error }) => {
        if (data) {
          updateStoredProfile({
            firstName: data.profile.firstName,
            lastName: data.profile.lastName,
            avatar: data.profile.avatar,
          })
        } else if (error) {
          console.error("[Dashboard] Failed to load profile:", error)
        }
      }).catch((error: unknown) => {
        console.error("[Dashboard] Failed to load profile:", error)
      })
    }
  }, [router])

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <DashboardSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
