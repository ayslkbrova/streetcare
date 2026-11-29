"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { Loader2 } from "lucide-react"
import { useRouter } from "@/i18n/navigation"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { apiClient } from "@/lib/api-client"
import { usersService } from "@/lib/api/users"
import { updateStoredRole } from "@/lib/api/auth"
import { AdminTabs } from "./components"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations("common.admin")
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    let active = true
    async function checkAccess() {
      if (!apiClient.getToken()) {
        router.replace("/login")
        return
      }
      const { data } = await usersService.getMe()
      if (!active) return
      if (!data) {
        apiClient.clearToken()
        localStorage.removeItem("auth_user")
        router.replace("/login")
        return
      }
      if (data.role !== "admin") {
        router.replace("/dashboard")
        return
      }
      updateStoredRole(data.role)
      setAuthorized(true)
    }
    void checkAccess()
    return () => { active = false }
  }, [router])

  if (!authorized) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <DashboardSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-6 md:py-8">
            <AdminTabs items={[
              { key: "home", label: t("home"), href: "/admin" },
              { key: "shelters", label: t("shelters"), href: "/admin/shelters" },
              { key: "content", label: t("content"), href: "/admin/content" },
              { key: "users", label: t("users"), href: "/admin/users" },
              { key: "log", label: t("log"), href: "/admin/log" },
            ]} />
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
