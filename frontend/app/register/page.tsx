import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Heart } from "lucide-react"

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen">
      {/* Left: decorative panel */}
      <div className="hidden flex-1 items-center justify-center bg-primary lg:flex">
        <div className="flex max-w-md flex-col gap-6 px-12 text-center">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-foreground/10">
              <Heart className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-primary-foreground font-serif text-balance">
            Start making a difference today
          </h2>
          <p className="text-primary-foreground/70 leading-relaxed">
            Create your free account and join thousands of animal lovers who are changing the lives of street animals through community action.
          </p>
          <div className="flex items-center justify-center gap-8 pt-4">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-primary-foreground font-serif">12K+</span>
              <span className="text-sm text-primary-foreground/60">Animals helped</span>
            </div>
            <div className="h-8 w-px bg-primary-foreground/20" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-primary-foreground font-serif">850+</span>
              <span className="text-sm text-primary-foreground/60">Shelters</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Heart className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground font-serif">StreetCare</span>
          </Link>

          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-2xl font-serif">Create your account</CardTitle>
              <CardDescription>Get started with StreetCare for free</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" placeholder="Jane" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" placeholder="Doe" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" placeholder="you@example.com" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="Create a password" />
              </div>
              <p className="text-xs text-muted-foreground">
                By creating an account, you agree to our{" "}
                <Link href="#" className="text-primary hover:underline">Terms of Service</Link>
                {" "}and{" "}
                <Link href="#" className="text-primary hover:underline">Privacy Policy</Link>.
              </p>
              <Button className="mt-1 rounded-full">Create Account</Button>
            </CardContent>
            <CardFooter className="justify-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-primary hover:underline">
                  Log in
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
