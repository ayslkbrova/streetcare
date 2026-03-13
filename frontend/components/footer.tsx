import Link from "next/link"
import { Heart } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Heart className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground font-serif">StreetCare</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              A community-based platform that helps people support street animals through donations, shelters, and care.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-foreground">Platform</h4>
            <Link href="#map" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Shelter Map</Link>
            <Link href="#donate" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Donate</Link>
            <Link href="#lost-found" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Lost & Found</Link>
            <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-foreground">Company</h4>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About Us</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Blog</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Careers</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-foreground">Legal</h4>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms of Service</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Cookie Policy</Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; 2026 StreetCare. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Made with care for animals everywhere.
          </p>
        </div>
      </div>
    </footer>
  )
}
