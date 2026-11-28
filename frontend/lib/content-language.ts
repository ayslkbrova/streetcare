export type ContentLanguage = "az" | "en" | "ru"

export const contentLanguages: ContentLanguage[] = ["az", "en", "ru"]

export function toContentLanguage(locale: string): ContentLanguage {
  return contentLanguages.includes(locale as ContentLanguage)
    ? (locale as ContentLanguage)
    : "az"
}
