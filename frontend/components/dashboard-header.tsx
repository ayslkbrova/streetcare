"use client"

import { Menu } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useCurrentUser } from "@/hooks/use-current-user"
import { LanguageSwitcher } from "@/components/language-switcher"
import { NotificationBell } from "@/components/notification-bell"

export function DashboardHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const { firstName, initials, avatar } = useCurrentUser()
  const t = useTranslations("dashboard.sharedComponents.header")

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-lg md:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label={t("toggleSidebar")}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="hidden sm:block">
          <p className="text-sm text-muted-foreground">
            {t("welcomeBack")},{" "}
            <span className="font-medium text-foreground">{firstName}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <NotificationBell label={t("notifications")} />
        <Avatar className="h-9 w-9 cursor-pointer">
          {avatar && <AvatarImage src={avatar} alt={t("profilePhoto")} />}
          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
