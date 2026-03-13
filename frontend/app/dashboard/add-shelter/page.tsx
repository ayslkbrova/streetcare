"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { MapPin, Upload, ImageIcon } from "lucide-react"

export default function AddShelterPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-serif md:text-3xl">
          Add Shelter Spot
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Register a new shelter or feeding station for the community.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader>
            <CardTitle>Shelter Details</CardTitle>
            <CardDescription>
              Provide information about the location so others can find and contribute.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Shelter Name</Label>
                <Input id="name" placeholder="e.g., Riverside Community Shelter" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" placeholder="142 Riverside Dr, Brooklyn, NY" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="type">Type</Label>
                  <Input id="type" placeholder="Shelter, Feeding Spot, Colony..." />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="hours">Operating Hours</Label>
                  <Input id="hours" placeholder="9 AM - 6 PM" />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={4}
                  placeholder="Tell the community about this shelter, what animals it serves, and how people can help..."
                />
              </div>

              {/* Image upload area */}
              <div className="flex flex-col gap-2">
                <Label>Photo</Label>
                <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/30 p-8 transition-colors hover:border-primary/40 hover:bg-secondary/50">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                      <ImageIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Upload an image
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG up to 5MB
                      </p>
                    </div>
                    <Button type="button" variant="outline" size="sm" className="mt-2 rounded-full">
                      <Upload className="mr-2 h-3.5 w-3.5" />
                      Choose File
                    </Button>
                  </div>
                </div>
              </div>

              <Button type="button" className="w-fit rounded-full" size="lg">
                <MapPin className="mr-2 h-4 w-4" />
                Add Shelter Location
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Side tips */}
        <div className="flex flex-col gap-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  Include a clear photo of the shelter entrance for easy identification.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  Mention if volunteers are welcome and how they can help.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  Provide the most specific address possible for accurate map placement.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  List what supplies or donations the shelter currently needs.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
