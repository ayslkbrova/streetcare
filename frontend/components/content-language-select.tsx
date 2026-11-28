"use client"

import { useTranslations } from "next-intl"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { contentLanguages, type ContentLanguage } from "@/lib/content-language"

export function ContentLanguageSelect({
  id,
  value,
  onValueChange,
}: {
  id: string
  value: ContentLanguage
  onValueChange: (value: ContentLanguage) => void
}) {
  const t = useTranslations("contentLanguage")

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t("writtenIn")}</Label>
      <Select
        value={value}
        onValueChange={(next) => {
          if (contentLanguages.includes(next as ContentLanguage)) onValueChange(next as ContentLanguage)
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {contentLanguages.map((language) => (
            <SelectItem key={language} value={language}>{t(`options.${language}`)}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
