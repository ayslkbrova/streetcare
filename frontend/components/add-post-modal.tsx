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
import { Heart, MapPin, AlertTriangle, ImagePlus } from "lucide-react"

const postTypes = [
  {
    value: "donation",
    label: "Donation Campaign",
    description: "Raise funds for an animal in need",
    icon: Heart,
  },
  {
    value: "shelter",
    label: "Shelter / Feeding Spot",
    description: "Register a new location on the map",
    icon: MapPin,
  },
  {
    value: "injured",
    label: "Injured Animal Report",
    description: "Alert the community about an animal",
    icon: AlertTriangle,
  },
]

export function AddPostModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedType, setSelectedType] = useState<string | null>(null)

  function handleClose(value: boolean) {
    onOpenChange(value)
    if (!value) {
      setTimeout(() => {
        setStep(1)
        setSelectedType(null)
      }, 200)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[540px]">
        {step === 1 ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">
                Create New Post
              </DialogTitle>
              <DialogDescription>
                Choose the type of post you want to create.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-3 py-2">
              {postTypes.map((type) => {
                const isSelected = selectedType === type.value
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setSelectedType(type.value)}
                    className={`flex items-start gap-4 rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                        : "border-border hover:border-primary/30 hover:bg-secondary/50"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        isSelected ? "bg-primary/15" : "bg-secondary"
                      }`}
                    >
                      <type.icon
                        className={`h-5 w-5 ${
                          isSelected
                            ? "text-primary"
                            : "text-muted-foreground"
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          isSelected ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {type.label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {type.description}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => handleClose(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                disabled={!selectedType}
                onClick={() => setStep(2)}
                className="rounded-full"
              >
                Continue
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">
                {selectedType === "donation"
                  ? "New Donation Campaign"
                  : selectedType === "shelter"
                    ? "New Shelter Location"
                    : "Report Injured Animal"}
              </DialogTitle>
              <DialogDescription>
                Fill in the details below to publish your post.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="post-title">Title</Label>
                <Input
                  id="post-title"
                  placeholder={
                    selectedType === "donation"
                      ? "e.g. Help Luna get surgery"
                      : selectedType === "shelter"
                        ? "e.g. Community Feeding Station"
                        : "e.g. Injured tabby near Oak Street"
                  }
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="post-description">Description</Label>
                <Textarea
                  id="post-description"
                  placeholder="Describe the situation, what help is needed, and any relevant details..."
                  className="min-h-24"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="post-location">Location</Label>
                <Input
                  id="post-location"
                  placeholder="e.g. Central Park, Manhattan"
                />
              </div>

              {selectedType === "donation" && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="post-goal">Funding Goal ($)</Label>
                  <Input
                    id="post-goal"
                    type="number"
                    placeholder="e.g. 2500"
                  />
                </div>
              )}

              {selectedType === "injured" && (
                <div className="flex flex-col gap-2">
                  <Label>Urgency Level</Label>
                  <Select>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select urgency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - Needs attention</SelectItem>
                      <SelectItem value="medium">Medium - Needs help soon</SelectItem>
                      <SelectItem value="high">High - Urgent care needed</SelectItem>
                      <SelectItem value="critical">Critical - Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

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
                onClick={() => setStep(1)}
                className="rounded-full"
              >
                Back
              </Button>
              <Button
                onClick={() => handleClose(false)}
                className="rounded-full"
              >
                Publish Post
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
