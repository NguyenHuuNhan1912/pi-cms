import i18n from "i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import { initReactI18next } from "react-i18next"

import { STORAGE_KEYS } from "~/shared/constants/common.constant"
import { ELanguage } from "~/shared/enums/common.enum"

/**
 * Every feature owns one namespace: `app/locales/<lang>/<namespace>.json`.
 * Add each new key to both `vi` and `en`.
 */
const files = import.meta.glob<{ default: Record<string, unknown> }>(
  "../locales/*/*.json",
  { eager: true }
)

const resources: Record<string, Record<string, Record<string, unknown>>> = {}
for (const [path, mod] of Object.entries(files)) {
  const match = path.match(/locales\/([^/]+)\/([^/]+)\.json$/)
  if (!match) continue
  const [, lang, ns] = match
  resources[lang] ??= {}
  resources[lang][ns] = mod.default
}

export const I18N_NAMESPACES = Object.keys(resources[ELanguage.En] ?? {})

if (!i18n.isInitialized) {
  void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      ns: I18N_NAMESPACES,
      defaultNS: "common",
      fallbackNS: "common",
      fallbackLng: ELanguage.En,
      supportedLngs: [ELanguage.Vi, ELanguage.En],
      interpolation: { escapeValue: false },
      detection: {
        order: ["localStorage", "navigator"],
        lookupLocalStorage: STORAGE_KEYS.LANGUAGE,
        caches: ["localStorage"],
      },
      returnNull: false,
    })
}

i18n.on("languageChanged", (lng) => {
  if (typeof document !== "undefined") document.documentElement.lang = lng
})

export default i18n
