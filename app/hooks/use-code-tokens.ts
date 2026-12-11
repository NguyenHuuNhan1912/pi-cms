import { useEffect, useState, type CSSProperties } from "react"
import type { ThemedToken } from "shiki/core"

import { CODE_THEME, getThemedHighlighter } from "~/lib/shiki"
import { CODE_LANGUAGE_META } from "~/shared/constants/common.constant"
import type { ECodeLanguage } from "~/shared/enums/common.enum"
import { useUiStore } from "~/stores/ui.store"

/** Colors of a picked theme; the app theme keeps the `code-*` tokens. */
export interface ICodeSurface {
  /** Code area. */
  body: CSSProperties
  /** Header bar and outer border, a shade lighter than the code area. */
  head: CSSProperties
}

interface ICodeTokens {
  tokens: ThemedToken[][]
  surface?: ICodeSurface
}

const lighten = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${100 - percent}%, white)`

/**
 * Shiki tokens of `code` (`null` while loading), in `theme` (e.g. the
 * snippet's own) or else the user's code theme setting. After a theme switch
 * the previous colors stay until the new theme loads.
 */
export function useCodeTokens(
  code: string,
  language: ECodeLanguage,
  theme?: string | null
) {
  const preferredTheme = useUiStore((state) => state.codeTheme)
  const codeTheme = theme ?? preferredTheme
  const [result, setResult] = useState<ICodeTokens | null>(null)

  useEffect(() => {
    let active = true
    const lang = CODE_LANGUAGE_META[language].shiki
    getThemedHighlighter(codeTheme, lang)
      .then(({ highlighter, theme }) => {
        if (!active) return
        const { tokens, bg, fg } = highlighter.codeToTokens(code, {
          lang: highlighter.getLoadedLanguages().includes(lang) ? lang : "text",
          theme,
        })
        setResult({
          tokens,
          surface:
            theme === CODE_THEME || !bg
              ? undefined
              : {
                  body: { backgroundColor: bg, color: fg },
                  head: {
                    backgroundColor: lighten(bg, 5),
                    borderColor: lighten(bg, 9),
                  },
                },
        })
      })
      .catch(() => active && setResult(null))
    return () => {
      active = false
    }
  }, [code, language, codeTheme])

  return result
}
