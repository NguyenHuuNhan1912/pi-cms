import {
  createHighlighterCore,
  type HighlighterCore,
  type ThemeRegistration,
} from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

/**
 * PI-CMS code theme. Code surfaces are dark (#141A21) in both app themes.
 * keyword #C684FF · function #61F3F3 · type #FFAC82 · string #5BE49B
 * number #FFD666 · punctuation #C4CDD5 · variable #DFE3E8 · comment #919EAB italic
 */
const PI_DARK_THEME: ThemeRegistration = {
  name: "pi-dark",
  type: "dark",
  colors: { "editor.background": "#141A21", "editor.foreground": "#DFE3E8" },
  fg: "#DFE3E8",
  bg: "#141A21",
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#919EAB", fontStyle: "italic" },
    },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "keyword.operator.new",
        "keyword.operator.expression",
        "keyword.operator.logical.python",
        "variable.language.this",
      ],
      settings: { foreground: "#C684FF" },
    },
    {
      scope: [
        "string",
        "string.template",
        "punctuation.definition.string",
        "markup.inline.raw",
      ],
      settings: { foreground: "#5BE49B" },
    },
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.language.boolean",
      ],
      settings: { foreground: "#FFD666" },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call entity.name.function",
        "variable.function",
      ],
      settings: { foreground: "#61F3F3" },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "support.type",
        "support.class",
        "entity.other.inherited-class",
        "meta.type.parameters entity.name.type",
        "variable.parameter.type",
      ],
      settings: { foreground: "#FFAC82" },
    },
    {
      scope: ["entity.name.tag", "support.class.component"],
      settings: { foreground: "#FFAC82" },
    },
    {
      scope: ["entity.other.attribute-name"],
      settings: { foreground: "#61F3F3" },
    },
    {
      scope: ["support.type.property-name", "meta.object-literal.key"],
      settings: { foreground: "#DFE3E8" },
    },
    {
      scope: [
        "variable",
        "variable.other",
        "variable.parameter",
        "meta.definition.variable",
      ],
      settings: { foreground: "#DFE3E8" },
    },
    {
      scope: [
        "punctuation",
        "meta.brace",
        "keyword.operator",
        "punctuation.separator",
        "punctuation.terminator",
      ],
      settings: { foreground: "#C4CDD5" },
    },
  ],
}

/** The app's own theme (`PI_DARK_THEME.name`), the default. */
export const CODE_THEME = "pi-dark"

type TThemeModule = Promise<{ default: ThemeRegistration }>

/**
 * Code themes users can pick (dark only: the code header and gutter are
 * styled for a dark surface). Bundled shiki themes load on first use.
 */
const THEME_LOADERS = {
  dracula: () => import("shiki/themes/dracula.mjs"),
  "one-dark-pro": () => import("shiki/themes/one-dark-pro.mjs"),
  "tokyo-night": () => import("shiki/themes/tokyo-night.mjs"),
  "github-dark": () => import("shiki/themes/github-dark.mjs"),
  "github-dark-dimmed": () => import("shiki/themes/github-dark-dimmed.mjs"),
  monokai: () => import("shiki/themes/monokai.mjs"),
  nord: () => import("shiki/themes/nord.mjs"),
  "night-owl": () => import("shiki/themes/night-owl.mjs"),
  "catppuccin-mocha": () => import("shiki/themes/catppuccin-mocha.mjs"),
  "material-theme-ocean": () => import("shiki/themes/material-theme-ocean.mjs"),
  "material-theme-palenight": () =>
    import("shiki/themes/material-theme-palenight.mjs"),
  "ayu-dark": () => import("shiki/themes/ayu-dark.mjs"),
  "synthwave-84": () => import("shiki/themes/synthwave-84.mjs"),
  "vitesse-dark": () => import("shiki/themes/vitesse-dark.mjs"),
  "rose-pine": () => import("shiki/themes/rose-pine.mjs"),
  "kanagawa-wave": () => import("shiki/themes/kanagawa-wave.mjs"),
  "everforest-dark": () => import("shiki/themes/everforest-dark.mjs"),
  "gruvbox-dark-medium": () => import("shiki/themes/gruvbox-dark-medium.mjs"),
  "solarized-dark": () => import("shiki/themes/solarized-dark.mjs"),
  poimandres: () => import("shiki/themes/poimandres.mjs"),
} satisfies Record<string, () => TThemeModule>

export type TCodeTheme = typeof CODE_THEME | keyof typeof THEME_LOADERS

/** Picker options, the app's own theme first. */
export const CODE_THEMES: { id: TCodeTheme; label: string }[] = [
  { id: CODE_THEME, label: "PI Dark" },
  { id: "dracula", label: "Dracula" },
  { id: "one-dark-pro", label: "Atom One Dark" },
  { id: "tokyo-night", label: "Tokyo Night" },
  { id: "github-dark", label: "GitHub Dark" },
  { id: "github-dark-dimmed", label: "GitHub Dark Dimmed" },
  { id: "monokai", label: "Monokai" },
  { id: "nord", label: "Nord" },
  { id: "night-owl", label: "Night Owl" },
  { id: "catppuccin-mocha", label: "Catppuccin Mocha" },
  { id: "material-theme-ocean", label: "Material Ocean" },
  { id: "material-theme-palenight", label: "Material Palenight" },
  { id: "ayu-dark", label: "Ayu Dark" },
  { id: "synthwave-84", label: "SynthWave '84" },
  { id: "vitesse-dark", label: "Vitesse Dark" },
  { id: "rose-pine", label: "Rosé Pine" },
  { id: "kanagawa-wave", label: "Kanagawa Wave" },
  { id: "everforest-dark", label: "Everforest Dark" },
  { id: "gruvbox-dark-medium", label: "Gruvbox Dark" },
  { id: "solarized-dark", label: "Solarized Dark" },
  { id: "poimandres", label: "Poimandres" },
]

/** A code theme id this version knows (saved values may be older). */
export const isCodeTheme = (value: string): value is TCodeTheme =>
  value === CODE_THEME || value in THEME_LOADERS

let highlighterPromise: Promise<HighlighterCore> | null = null

/** Lazily creates one highlighter for the whole app (JS regex engine, no WASM). */
export function getHighlighter() {
  highlighterPromise ??= createHighlighterCore({
    themes: [PI_DARK_THEME],
    langs: [
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/tsx.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/css.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/bash.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/python.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/vue.mjs"),
      import("shiki/langs/angular-ts.mjs"),
    ],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })
  return highlighterPromise
}

/** Less common grammars (several are large): loaded the first time they show. */
const EXTRA_LANG_LOADERS: Record<string, () => Promise<unknown>> = {
  scss: () => import("shiki/langs/scss.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  php: () => import("shiki/langs/php.mjs"),
  c: () => import("shiki/langs/c.mjs"),
  cpp: () => import("shiki/langs/cpp.mjs"),
  csharp: () => import("shiki/langs/csharp.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  kotlin: () => import("shiki/langs/kotlin.mjs"),
  swift: () => import("shiki/langs/swift.mjs"),
  dart: () => import("shiki/langs/dart.mjs"),
}

/**
 * The highlighter with `theme` (and the `lang` grammar, when it is one of
 * the lazy ones) loaded. An unknown theme id, e.g. one saved by an older
 * version, falls back to the app theme.
 */
export async function getThemedHighlighter(theme: string, lang?: string) {
  const highlighter = await getHighlighter()
  const id = isCodeTheme(theme) ? theme : CODE_THEME
  const loadLang =
    lang && !highlighter.getLoadedLanguages().includes(lang)
      ? EXTRA_LANG_LOADERS[lang]
      : undefined
  await Promise.all([
    id !== CODE_THEME && !highlighter.getLoadedThemes().includes(id)
      ? highlighter.loadTheme(THEME_LOADERS[id]())
      : undefined,
    loadLang
      ? highlighter.loadLanguage(
          loadLang() as Parameters<HighlighterCore["loadLanguage"]>[0]
        )
      : undefined,
  ])
  return { highlighter, theme: id }
}
