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

export const CODE_THEME = PI_DARK_THEME.name as string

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
