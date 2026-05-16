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
import { AlertTriangle, ImagePlus, MapPin, Phone } from "lucide-react"

export function ReportAnimalModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [species, setSpecies] = useState("")
  const [urgency, setUrgency] = useState("")

  function handleClose(value: boolean) {
    onOpenChange(value)
    if (!value) {
      setTimeout(() => {
        setSpecies("")
        setUrgency("")
      }, 200)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <DialogTitle className="font-serif text-xl">
                Report Injured Animal
              </DialogTitle>
              <DialogDescription>
                Alert the community about an animal that needs help.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="animal-name">Animal Name</Label>
              <Input
                id="animal-name"
                placeholder="e.g. Luna (or Unknown)"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Species</Label>
              <Select value={species} onValueChange={setSpecies}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select species" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cat">Cat</SelectItem>
                  <SelectItem value="dog">Dog</SelectItem>
                  <SelectItem value="bird">Bird</SelectItem>
                  <SelectItem value="rabbit">Rabbit</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="animal-condition">Condition / Injury</Label>
            <Textarea
              id="animal-condition"
              placeholder="Describe the animal's condition and injury (e.g. broken leg, malnutrition, eye infection...)"
              className="min-h-20"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="animal-location">
              <MapPin className="mr-1.5 inline h-3.5 w-3.5" />
              Location
            </Label>
            <Input
              id="animal-location"
              placeholder="e.g. Oak Street, Brooklyn"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Urgency Level</Label>
              <Select value={urgency} onValueChange={setUrgency}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select urgency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="animal-goal">Funding Goal ($)</Label>
              <Input
                id="animal-goal"
                type="number"
                placeholder="e.g. 2500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="animal-contact">
              <Phone className="mr-1.5 inline h-3.5 w-3.5" />
              Contact Number
            </Label>
            <Input
              id="animal-contact"
              type="tel"
              placeholder="e.g. (555) 123-4567"
            />
          </div>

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
            onClick={() => handleClose(false)}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            onClick={() => handleClose(false)}
            className="rounded-full"
          >
            <AlertTriangle className="mr-2 h-4 w-4" />
            Submit Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
