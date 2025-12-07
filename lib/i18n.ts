import { translations, useTranslation, type Language } from "./translations"
import { useFinanceStore } from "./store"

export function t(key: string): string {
  const { language } = useFinanceStore.getState()
  const trans = translations[language] || translations.en
  return (trans as any)[key] || key
}

export { translations, useTranslation, type Language }
