import { ECodeLanguage } from "~/shared/enums/common.enum"
import type { ISnippet } from "~/shared/models/snippet.model"

/** File extension per language, for default file names. */
export const LANGUAGE_EXTENSION: Record<ECodeLanguage, string> = {
  [ECodeLanguage.TypeScript]: "ts",
  [ECodeLanguage.JavaScript]: "js",
  [ECodeLanguage.Tsx]: "tsx",
  [ECodeLanguage.Css]: "css",
  [ECodeLanguage.Json]: "json",
  [ECodeLanguage.Bash]: "sh",
  [ECodeLanguage.Sql]: "sql",
  [ECodeLanguage.Python]: "py",
  [ECodeLanguage.Html]: "html",
  [ECodeLanguage.Vue]: "vue",
  [ECodeLanguage.Angular]: "ts",
  [ECodeLanguage.Scss]: "scss",
  [ECodeLanguage.Go]: "go",
  [ECodeLanguage.Java]: "java",
  [ECodeLanguage.Php]: "php",
  [ECodeLanguage.C]: "c",
  [ECodeLanguage.Cpp]: "cpp",
  [ECodeLanguage.CSharp]: "cs",
  [ECodeLanguage.Rust]: "rs",
  [ECodeLanguage.Kotlin]: "kt",
  [ECodeLanguage.Swift]: "swift",
  [ECodeLanguage.Dart]: "dart",
}

/** `utils/formatCurrency.ts` → `formatCurrency.ts`. */
export const fileBaseName = (fileName: string) =>
  fileName.split("/").pop() || fileName

export const countLines = (code: string) => code.split("\n").length

/** `useThrottle` + TypeScript → `useThrottle.ts`. */
export const defaultFileName = (name: string, language: ECodeLanguage) => {
  const base = name.trim().replace(/[^\w.-]+/g, "")
  return base ? `${base}.${LANGUAGE_EXTENSION[language]}` : ""
}

/** Guesses the usage language from its file name, else the main language. */
export const languageFromFileName = (
  fileName: string,
  fallback: ECodeLanguage
) => {
  const extension = fileName.split(".").pop()?.toLowerCase()
  if (extension === "tsx" || extension === "jsx") return ECodeLanguage.Tsx
  if (!extension || LANGUAGE_EXTENSION[fallback] === extension) return fallback
  const match = (Object.keys(LANGUAGE_EXTENSION) as ECodeLanguage[]).find(
    (language) => LANGUAGE_EXTENSION[language] === extension
  )
  return match ?? fallback
}

/** Downloads snippets as a JSON file (Export button). */
export function downloadSnippets(snippets: ISnippet[]) {
  const blob = new Blob([JSON.stringify(snippets, null, 2)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `snippets-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

/** True when the key event comes from a text field (skip shortcuts). */
export const isTypingTarget = (target: EventTarget | null) => {
  const element = target as HTMLElement | null
  if (!element) return false
  return (
    element.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName)
  )
}

/** `example.tsx` for TypeScript (usage is usually JSX), else `example.<ext>`. */
export const defaultUsageFileName = (language: ECodeLanguage) =>
  `example.${language === ECodeLanguage.TypeScript ? "tsx" : LANGUAGE_EXTENSION[language]}`

/** The usage example is stored without a file name: derive one for display. */
export const usageLanguageOf = (language: ECodeLanguage) =>
  languageFromFileName(defaultUsageFileName(language), language)
