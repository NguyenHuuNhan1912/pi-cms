import {
  ECodeLanguage,
  ELanguage,
  EResourceStatus,
  EVisibility,
} from "~/shared/enums/common.enum"

export const APP_NAME = "PI-CMS"

export const STORAGE_KEYS = {
  LANGUAGE: "pi-cms.language",
  THEME: "pi-cms.theme",
  UI: "pi-cms.ui",
  /** sessionStorage: PKCE verifier + where to go while away at the OAuth provider. */
  OAUTH: "pi-cms.oauth",
} as const

export const DEFAULT_PAGE_SIZE = 8
export const PAGE_SIZE_OPTIONS = [8, 16, 32, 64] as const

/** How long a copy button stays in its "Copied!" state. */
export const COPY_FEEDBACK_MS = 1800

export const SUPPORTED_LANGUAGES = [
  { code: ELanguage.Vi, short: "VI", label: "Tiếng Việt", locale: "vi-VN" },
  { code: ELanguage.En, short: "EN", label: "English", locale: "en-US" },
] as const

type TTone =
  "primary" | "secondary" | "info" | "success" | "warning" | "error" | "neutral"

export interface ICodeLanguageMeta {
  /** Full name in detail views. */
  label: string
  /** Abbreviation in dense lists. */
  short: string
  /** Shiki grammar id. */
  shiki: string
  tone: TTone
}

export const CODE_LANGUAGE_META: Record<ECodeLanguage, ICodeLanguageMeta> = {
  [ECodeLanguage.TypeScript]: {
    label: "TypeScript",
    short: "TS",
    shiki: "typescript",
    tone: "info",
  },
  [ECodeLanguage.JavaScript]: {
    label: "JavaScript",
    short: "JS",
    shiki: "javascript",
    tone: "warning",
  },
  [ECodeLanguage.Tsx]: {
    label: "TSX",
    short: "TSX",
    shiki: "tsx",
    tone: "info",
  },
  [ECodeLanguage.Css]: {
    label: "CSS",
    short: "CSS",
    shiki: "css",
    tone: "secondary",
  },
  [ECodeLanguage.Json]: {
    label: "JSON",
    short: "JSON",
    shiki: "json",
    tone: "neutral",
  },
  [ECodeLanguage.Bash]: {
    label: "Bash",
    short: "SH",
    shiki: "bash",
    tone: "neutral",
  },
  [ECodeLanguage.Sql]: {
    label: "SQL",
    short: "SQL",
    shiki: "sql",
    tone: "warning",
  },
  [ECodeLanguage.Python]: {
    label: "Python",
    short: "PY",
    shiki: "python",
    tone: "info",
  },
  [ECodeLanguage.Html]: {
    label: "HTML",
    short: "HTML",
    shiki: "html",
    tone: "error",
  },
  [ECodeLanguage.Vue]: {
    label: "Vue",
    short: "VUE",
    shiki: "vue",
    tone: "success",
  },
  [ECodeLanguage.Angular]: {
    label: "Angular",
    short: "NG",
    shiki: "angular-ts",
    tone: "error",
  },
  [ECodeLanguage.Scss]: {
    label: "SCSS",
    short: "SCSS",
    shiki: "scss",
    tone: "secondary",
  },
  [ECodeLanguage.Go]: { label: "Go", short: "GO", shiki: "go", tone: "info" },
  [ECodeLanguage.Java]: {
    label: "Java",
    short: "JAVA",
    shiki: "java",
    tone: "warning",
  },
  [ECodeLanguage.Php]: {
    label: "PHP",
    short: "PHP",
    shiki: "php",
    tone: "secondary",
  },
  [ECodeLanguage.C]: { label: "C", short: "C", shiki: "c", tone: "neutral" },
  [ECodeLanguage.Cpp]: {
    label: "C++",
    short: "C++",
    shiki: "cpp",
    tone: "info",
  },
  [ECodeLanguage.CSharp]: {
    label: "C#",
    short: "C#",
    shiki: "csharp",
    tone: "secondary",
  },
  [ECodeLanguage.Rust]: {
    label: "Rust",
    short: "RS",
    shiki: "rust",
    tone: "warning",
  },
  [ECodeLanguage.Kotlin]: {
    label: "Kotlin",
    short: "KT",
    shiki: "kotlin",
    tone: "secondary",
  },
  [ECodeLanguage.Swift]: {
    label: "Swift",
    short: "SWIFT",
    shiki: "swift",
    tone: "error",
  },
  [ECodeLanguage.Dart]: {
    label: "Dart",
    short: "DART",
    shiki: "dart",
    tone: "info",
  },
}

/** Badge tone per status; label comes from `enums.resourceStatus.*`. */
export const RESOURCE_STATUS_TONE: Record<EResourceStatus, TTone> = {
  [EResourceStatus.Published]: "success",
  [EResourceStatus.Draft]: "warning",
  [EResourceStatus.InReview]: "info",
  [EResourceStatus.Archived]: "neutral",
}

export const VISIBILITY_OPTIONS = [
  EVisibility.Public,
  EVisibility.Team,
  EVisibility.Private,
] as const
