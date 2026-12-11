import type { Options, Plugin } from "prettier"

import { ECodeLanguage } from "~/shared/enums/common.enum"

/**
 * Same style as the repo's `.prettierrc` (minus the Tailwind class sorter,
 * which needs Node): no semicolons, double quotes, 2 spaces, 80 columns.
 */
const OPTIONS: Options = {
  semi: false,
  singleQuote: false,
  tabWidth: 2,
  trailingComma: "es5",
  printWidth: 80,
  endOfLine: "lf",
}

type TPluginLoader = () => Promise<Plugin>

// Loaded on first use: the parsers weigh several hundred KB each
const estree: TPluginLoader = () => import("prettier/plugins/estree")
const babel: TPluginLoader = () => import("prettier/plugins/babel")
const typescript: TPluginLoader = () => import("prettier/plugins/typescript")
const postcss: TPluginLoader = () => import("prettier/plugins/postcss")
const html: TPluginLoader = () => import("prettier/plugins/html")
const angular: TPluginLoader = () => import("prettier/plugins/angular")

const FORMATTERS: Partial<
  Record<ECodeLanguage, { parser: string; plugins: TPluginLoader[] }>
> = {
  [ECodeLanguage.TypeScript]: {
    parser: "typescript",
    plugins: [typescript, estree],
  },
  [ECodeLanguage.Tsx]: { parser: "typescript", plugins: [typescript, estree] },
  // Babel also parses JSX
  [ECodeLanguage.JavaScript]: { parser: "babel", plugins: [babel, estree] },
  [ECodeLanguage.Json]: { parser: "json", plugins: [babel, estree] },
  [ECodeLanguage.Css]: { parser: "css", plugins: [postcss] },
  [ECodeLanguage.Scss]: { parser: "scss", plugins: [postcss] },
  // Inline <style> / <script> are formatted too
  [ECodeLanguage.Html]: {
    parser: "html",
    plugins: [html, postcss, babel, estree],
  },
  [ECodeLanguage.Vue]: {
    parser: "vue",
    plugins: [html, postcss, babel, typescript, estree],
  },
  // Angular snippets are components (`.ts`); `template:` is formatted as Angular
  [ECodeLanguage.Angular]: {
    parser: "typescript",
    plugins: [typescript, estree, html, angular],
  },
}

/** Bash, SQL, Python, Go, Java, C-family, Rust… have no Prettier parser. */
const canFormat = (language: ECodeLanguage) => language in FORMATTERS

/**
 * Formats `code` with Prettier in the browser. Throws on a syntax error
 * (see `errorLine`) or an unsupported language.
 */
async function format(code: string, language: ECodeLanguage) {
  const formatter = FORMATTERS[language]
  if (!formatter) throw new Error(`No formatter for ${language}`)
  const [{ format: prettierFormat }, ...plugins] = await Promise.all([
    import("prettier/standalone"),
    ...formatter.plugins.map((load) => load()),
  ])
  const formatted = await prettierFormat(code, {
    ...OPTIONS,
    parser: formatter.parser,
    plugins,
  })
  // The editor shows a trailing newline as an empty last line
  return formatted.replace(/\n$/, "")
}

/** 1-based line of a Prettier syntax error, if it has one. */
const errorLine = (error: unknown) => {
  const line = (error as { loc?: { start?: { line?: number } } } | undefined)
    ?.loc?.start?.line
  return typeof line === "number" ? line : undefined
}

export const codeFormatter = {
  canFormat,
  format,
  errorLine,
}
