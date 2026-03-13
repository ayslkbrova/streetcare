"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Eye, ImagePlus } from "lucide-react"

export function ReportPetModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [reportType, setReportType] = useState<"lost" | "found" | null>(null)

  function handleClose(value: boolean) {
    onOpenChange(value)
    if (!value) {
      setTimeout(() => setReportType(null), 200)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[540px]">
        {!reportType ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">
                Report a Pet
              </DialogTitle>
              <DialogDescription>
                Choose whether you lost a pet or found one.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-3 py-2">
              <button
                type="button"
                onClick={() => setReportType("lost")}
                className="flex items-start gap-4 rounded-xl border border-border p-4 text-left transition-all hover:border-destructive/40 hover:bg-destructive/5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10">
                  <Search className="h-5 w-5 text-destructive" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    I Lost My Pet
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Report a missing pet so the community can help find them.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setReportType("found")}
                className="flex items-start gap-4 rounded-xl border border-border p-4 text-left transition-all hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Eye className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    I Found a Pet
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Report a found pet to help reunite them with their owner.
                  </p>
                </div>
              </button>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => handleClose(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">
                {reportType === "lost"
                  ? "Report Lost Pet"
                  : "Report Found Pet"}
              </DialogTitle>
              <DialogDescription>
                {reportType === "lost"
                  ? "Provide details so the community can help find your pet."
                  : "Provide details to help reunite this pet with their owner."}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="pet-name">
                  {reportType === "lost" ? "Pet Name" : "Name (if known)"}
                </Label>
                <Input
                  id="pet-name"
                  placeholder={
                    reportType === "lost"
                      ? "e.g. Buddy"
                      : "e.g. Unknown / Whiskers"
                  }
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Species</Label>
                  <Select>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dog">Dog</SelectItem>
                      <SelectItem value="cat">Cat</SelectItem>
                      <SelectItem value="bird">Bird</SelectItem>
                      <SelectItem value="rabbit">Rabbit</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="pet-breed">Breed</Label>
                  <Input
                    id="pet-breed"
                    placeholder="e.g. Golden Retriever"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="pet-location">
                  {reportType === "lost"
                    ? "Last Seen Location"
                    : "Where Found"}
                </Label>
                <Input
                  id="pet-location"
                  placeholder="e.g. Central Park, near Bethesda Fountain"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="pet-description">Description</Label>
                <Textarea
                  id="pet-description"
                  placeholder={
                    reportType === "lost"
                      ? "Describe your pet's appearance, collar, distinguishing marks..."
                      : "Describe the pet's condition, collar, behavior..."
                  }
                  className="min-h-20"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="pet-contact">Contact Number</Label>
                <Input
                  id="pet-contact"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              {/* Image upload area */}
              <div className="flex flex-col gap-2">
                <Label>Photo</Label>
                <div className="flex h-28 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-border transition-colors hover:border-primary/40 hover:bg-primary/5">
                  <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                    <ImagePlus className="h-6 w-6" />
                    <span className="text-xs font-medium">
                      Click to upload or drag and drop
                    </span>
                    <span className="text-[11px]">PNG, JPG up to 5MB</span>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setReportType(null)}
                className="rounded-full"
              >
                Back
              </Button>
              <Button
                onClick={() => handleClose(false)}
                className="rounded-full"
              >
                {reportType === "lost"
                  ? "Submit Lost Report"
                  : "Submit Found Report"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
