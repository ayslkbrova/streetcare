import Image from "next/image"
import { useFormatter, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Calendar, MessageCircle } from "lucide-react"

const pets = [
  {
    id: 1,
    key: "lostDog",
    image: "/images/lost-1.jpg",
    status: "lost",
    breed: "goldenRetriever",
    date: "2026-02-22",
  },
  {
    id: 2,
    key: "foundCat",
    image: "/images/lost-2.jpg",
    status: "found",
    breed: "siameseCat",
    date: "2026-02-24",
  },
  {
    id: 3,
    key: "lostPuppy",
    image: "/images/lost-3.jpg",
    status: "lost",
    breed: "beagleMix",
    date: "2026-02-26",
  },
]

export function LostFoundSection() {
  const t = useTranslations("lostFound.sharedComponents.landing")
  const enums = useTranslations("enums")
  const format = useFormatter()

  return (
    <section id="lost-found" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center text-center">
          <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5 text-sm border border-border">
            {t("badge")}
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground font-serif md:text-4xl text-balance">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            {t("description")}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {pets.map((pet) => (
            <Card key={pet.id} className="overflow-hidden border-border/60 shadow-sm transition-shadow hover:shadow-md">
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={pet.image}
                  alt={t("petImageAlt", { status: enums(`status.${pet.status}`), name: t(`pets.${pet.key}.name`), breed: t(`breeds.${pet.breed}`) })}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
                <Badge
                  className={`absolute left-3 top-3 rounded-full border-0 ${
                    pet.status === "lost"
                      ? "bg-destructive text-destructive-foreground"
                      : "bg-accent text-accent-foreground"
                  }`}
                >
                  {enums(`status.${pet.status}`)}
                </Badge>
              </div>
              <CardContent className="flex flex-col gap-3 p-6">
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground">{t(`pets.${pet.key}.name`)}</h3>
                  <p className="text-sm text-muted-foreground">{t(`breeds.${pet.breed}`)}</p>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">{t(`pets.${pet.key}.description`)}</p>

                <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{t(`pets.${pet.key}.location`)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{format.dateTime(new Date(`${pet.date}T12:00:00.000Z`), { dateStyle: "medium", timeZone: "UTC" })}</span>
                  </div>
                </div>

                <Button variant="outline" className="mt-1 rounded-full">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  {t("contactOwner")}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
