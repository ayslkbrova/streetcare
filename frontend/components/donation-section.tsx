import Image from "next/image"
import { useTranslations } from "next-intl"
import { useFormatMoney } from "@/lib/format-money"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart } from "lucide-react"

const animals = [
  {
    id: 1,
    key: "caseOne",
    image: "/images/animal-1.jpg",
    raised: 1840,
    goal: 2500,
    donors: 142,
    urgent: true,
  },
  {
    id: 2,
    key: "caseTwo",
    image: "/images/animal-2.jpg",
    raised: 920,
    goal: 1500,
    donors: 67,
    urgent: false,
  },
  {
    id: 3,
    key: "caseThree",
    image: "/images/animal-3.jpg",
    raised: 3200,
    goal: 4000,
    donors: 215,
    urgent: true,
  },
]

export function DonationSection() {
  const t = useTranslations("donate.sharedComponents.landing")
  const formatMoney = useFormatMoney()

  return (
    <section id="donate" className="bg-secondary/40 py-20 md:py-28">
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
          {animals.map((animal) => {
            const percentage = Math.round((animal.raised / animal.goal) * 100)
            return (
              <Card key={animal.id} className="overflow-hidden border-border/60 shadow-sm transition-shadow hover:shadow-md">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={animal.image}
                    alt={t("animalImageAlt", { name: t(`animals.${animal.key}.name`) })}
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {animal.urgent && (
                    <Badge className="absolute left-3 top-3 rounded-full bg-destructive text-destructive-foreground border-0">
                      {t("urgent")}
                    </Badge>
                  )}
                </div>
                <CardContent className="flex flex-col gap-4 p-6">
                  <div>
                    <h3 className="text-lg font-semibold text-card-foreground">{t(`animals.${animal.key}.name`)}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {t(`animals.${animal.key}.description`)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-foreground">
                        {formatMoney(animal.raised)}
                      </span>
                      <span className="text-muted-foreground">
                        {t("ofGoal", { goal: formatMoney(animal.goal) })}
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2.5" />
                    <p className="text-xs text-muted-foreground">
                      {t("donorProgress", { donors: animal.donors, percentage })}
                    </p>
                  </div>

                  <Button className="mt-1 rounded-full">
                    <Heart className="mr-2 h-4 w-4" />
                    {t("donateNow")}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
