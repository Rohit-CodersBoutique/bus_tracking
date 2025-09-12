"use client"

import { Button } from "../ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Switch } from "../ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { useAccessibility } from "./accessibility-provider"
import { Settings, Globe, Eye, Type } from "lucide-react"
import { useState } from "react"

const translations = {
  en: {
    accessibility: "Accessibility Settings",
    language: "Language",
    english: "English",
    hindi: "हिंदी (Hindi)",
    highContrast: "High Contrast Mode",
    highContrastDesc: "Improves visibility for users with visual impairments",
    fontSize: "Font Size",
    normal: "Normal",
    large: "Large",
    extraLarge: "Extra Large",
    close: "Close",
  },
  hi: {
    accessibility: "पहुंच सेटिंग्स",
    language: "भाषा",
    english: "English",
    hindi: "हिंदी (Hindi)",
    highContrast: "उच्च कंट्रास्ट मोड",
    highContrastDesc: "दृष्टि बाधित उपयोगकर्ताओं के लिए दृश्यता में सुधार",
    fontSize: "फ़ॉन्ट आकार",
    normal: "सामान्य",
    large: "बड़ा",
    extraLarge: "अतिरिक्त बड़ा",
    close: "बंद करें",
  },
}

export function AccessibilityMenu() {
  const { language, setLanguage, highContrast, setHighContrast, fontSize, setFontSize } = useAccessibility()
  const [isOpen, setIsOpen] = useState(false)
  const t = translations[language]

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 bg-background/80 backdrop-blur-sm"
        aria-label={t.accessibility}
      >
        <Settings className="h-4 w-4" />
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-background">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                {t.accessibility}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Language Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  {t.language}
                </label>
                <Select value={language} onValueChange={(value) => setLanguage(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">{t.english}</SelectItem>
                    <SelectItem value="hi">{t.hindi}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* High Contrast Mode */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  {t.highContrast}
                </label>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t.highContrastDesc}</span>
                  <Switch checked={highContrast} onCheckedChange={setHighContrast} aria-label={t.highContrast} />
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Type className="h-4 w-4" />
                  {t.fontSize}
                </label>
                <Select
                  value={fontSize}
                  onValueChange={(value) => setFontSize(value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">{t.normal}</SelectItem>
                    <SelectItem value="large">{t.large}</SelectItem>
                    <SelectItem value="extra-large">{t.extraLarge}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={() => setIsOpen(false)} className="w-full">
                {t.close}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
