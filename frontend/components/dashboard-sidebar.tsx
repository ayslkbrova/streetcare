"use client"

import { useTranslations } from "next-intl"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { authService } from "@/lib/api/auth"
import { useCurrentUser } from "@/hooks/use-current-user"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Heart,
  LayoutDashboard,
  MapPin,
  PlusCircle,
  AlertTriangle,
  Search,
  FileText,
  Settings,
  LogOut,
  PawPrint,
  X,
  Shield,
} from "lucide-react"

const navItems = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "map", href: "/dashboard/map", icon: MapPin },
  { key: "addShelterSpot", href: "/dashboard/add-shelter", icon: PlusCircle },
  { key: "injuredAnimals", href: "/dashboard/injured", icon: AlertTriangle },
  { key: "lostFound", href: "/dashboard/lost-found", icon: Search },
  { key: "myPosts", href: "/dashboard/my-posts", icon: FileText },
  { key: "settings", href: "/dashboard/settings", icon: Settings },
]

export function DashboardSidebar({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations("sidebar.sharedComponents.dashboard")
  const settingsT = useTranslations("settings.sharedComponents.dashboardSidebar")
  const { user, fullName, initials, avatar } = useCurrentUser()
  const visibleNavItems = user?.role === "admin"
    ? [...navItems, { key: "admin", href: "/admin", icon: Shield }]
    : navItems

  const handleSignOut = async () => {
    await authService.logout()
    router.push("/login")
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform duration-200 lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Heart className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground font-serif">
              StreetCare
            </span>
          </Link>
          <button
            className="flex items-center justify-center rounded-md p-1 text-muted-foreground hover:text-foreground lg:hidden"
            onClick={onClose}
            aria-label={t("closeSidebar")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-1">
            {visibleNavItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <item.icon className="h-[18px] w-[18px] shrink-0" />
                  {item.key === "settings"
                    ? settingsT("label")
                    : t(`navigation.${item.key}`)}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
            <Avatar className="h-9 w-9 shrink-0">
              {avatar && <AvatarImage src={avatar} alt={t("profilePhoto")} />}
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {user ? initials : <PawPrint className="h-4 w-4" />}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium text-foreground">{fullName}</p>
              {user?.email && (
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mt-1 w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
            onClick={handleSignOut}
          >
            <LogOut className="h-[18px] w-[18px]" />
            {t("signOut")}
          </Button>
        </div>
      </aside>
    </>
  )
}
