"use client"

import { useAccessibility } from "@/components/accessibility/accessibility-provider"

export const translations = {}

export function useTranslations() {
  const { language } = useAccessibility()
  return translations[language]
}
