"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, Menu, X } from "lucide-react"

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Heart className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground font-serif">
            StreetCare
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="#map" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Map
          </Link>
          <Link href="#donate" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Donate
          </Link>
          <Link href="#lost-found" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Lost & Found
          </Link>
          <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Log in
          </Link>
          <Button asChild size="lg" className="rounded-full">
            <Link href="/register">Get Started</Link>
          </Button>
        </div>

        <button
          className="flex items-center justify-center md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <Link href="#map" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              Map
            </Link>
            <Link href="#donate" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              Donate
            </Link>
            <Link href="#lost-found" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              Lost & Found
            </Link>
            <Link href="/login" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>
              Log in
            </Link>
            <Button asChild className="rounded-full">
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
