"use client"

import React from "react"
import { createContext, useContext, useEffect, useState } from "react"

// Context type removed - using plain JavaScript

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined)

export function AccessibilityProvider({ children }) {
  const [language, setLanguage] = useState<"en" | "hi">("en")
  const [highContrast, setHighContrast] = useState(false)
  const [fontSize, setFontSize] = useState<"normal" | "large" | "extra-large">("normal")

  useEffect(() => {
    // Load preferences from localStorage
    const savedLanguage = localStorage.getItem("phoenicia-language")
    const savedHighContrast = localStorage.getItem("phoenicia-high-contrast") === "true"
    const savedFontSize = localStorage.getItem("phoenicia-font-size")

    if (savedLanguage) setLanguage(savedLanguage)
    if (savedHighContrast) setHighContrast(savedHighContrast)
    if (savedFontSize) setFontSize(savedFontSize)
  }, [])

  useEffect(() => {
    // Apply high contrast mode
    if (highContrast) {
      document.documentElement.classList.add("high-contrast")
    } else {
      document.documentElement.classList.remove("high-contrast")
    }
    localStorage.setItem("phoenicia-high-contrast", highContrast.toString())
  }, [highContrast])

  useEffect(() => {
    // Apply font size
    document.documentElement.classList.remove("font-large", "font-extra-large")
    if (fontSize === "large") {
      document.documentElement.classList.add("font-large")
    } else if (fontSize === "extra-large") {
      document.documentElement.classList.add("font-extra-large")
    }
    localStorage.setItem("phoenicia-font-size", fontSize)
  }, [fontSize])

  useEffect(() => {
    // Save language preference
    localStorage.setItem("phoenicia-language", language)
    document.documentElement.lang = language
  }, [language])

  return (
    <AccessibilityContext.Provider
      value={{
        language,
        setLanguage,
        highContrast,
        setHighContrast,
        fontSize,
        setFontSize,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  )
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext)
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider")
  }
  return context
}
