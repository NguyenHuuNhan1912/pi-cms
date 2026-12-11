import { cn } from "~/lib/utils"
import { useMemo, type ReactNode } from "react"

import { CopyButton } from "~/components/common/copy-button"
import { LanguageBadge } from "~/components/common/resource-badges"
import { useCodeTokens } from "~/hooks/use-code-tokens"
import type { ECodeLanguage } from "~/shared/enums/common.enum"
import { useUiStore } from "~/stores/ui.store"

interface ICodeBlockProps {
  code: string
  language: ECodeLanguage
  /** Shown in the header, e.g. `hooks/useDebounce.ts`. */
  fileName?: string
  /** Extra controls in the header, before the copy button. */
  actions?: ReactNode
  /** Hide the header bar entirely. */
  bare?: boolean
  /** Override the user's "Show line numbers" setting. */
  lineNumbers?: boolean
  /** Code theme id (e.g. the snippet's); the user's setting when unset. */
  theme?: string | null
  /** Lines to tint, 1-based. */
  highlightLines?: number[]
  maxHeight?: number | string
  onCopied?: () => void
  className?: string
}

/** Code surface: JetBrains Mono on #141A21 in both themes. */
export function CodeBlock({
  code,
  language,
  fileName,
  actions,
  bare,
  lineNumbers,
  highlightLines,
  maxHeight,
  theme,
  onCopied,
  className,
}: ICodeBlockProps) {
  const showLineNumbersSetting = useUiStore((state) => state.showLineNumbers)
  const codeFontSize = useUiStore((state) => state.codeFontSize)
  const showLineNumbers = lineNumbers ?? showLineNumbersSetting
  const highlightedCode = useCodeTokens(code, language, theme)
  const tokens = highlightedCode?.tokens
  const surface = highlightedCode?.surface
  const plainLines = useMemo(() => code.split("\n"), [code])
  const highlighted = useMemo(() => new Set(highlightLines), [highlightLines])

  const lines: ReactNode[][] = tokens
    ? tokens.map((line) =>
        line.map((token, index) => (
          <span
            key={index}
            style={{
              color: token.color,
              fontStyle: token.fontStyle === 1 ? "italic" : undefined,
            }}
          >
            {token.content}
          </span>
        ))
      )
    : plainLines.map((line) => [line])

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-code-border bg-code text-code-foreground",
        className
      )}
      // The user's code theme, if not the app's own
      style={surface?.body}
    >
      {/* Tokens inside resolve to their dark values on the dark surface */}
      <div className="dark">
        {!bare && (
          <div
            className="flex h-11 items-center justify-between gap-3 border-b border-grey-500/16 bg-code-head ps-4 pe-2"
            style={surface?.head}
          >
            <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-grey-400">
              <LanguageBadge
                language={language}
                short
                className="h-5 rounded-xs px-1.5 text-[10.5px] font-semibold"
              />
              {fileName && <span className="truncate">{fileName}</span>}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {actions}
              <CopyButton
                text={code}
                variant="outline"
                size="xs"
                onCopied={onCopied}
                className="border-grey-500/24 bg-transparent text-grey-400 shadow-none hover:bg-grey-500/16 hover:text-grey-100"
              />
            </span>
          </div>
        )}
        <pre
          className="overflow-auto py-4 font-mono"
          style={{
            maxHeight,
            fontSize: codeFontSize,
            lineHeight: `${Math.round(codeFontSize * 1.7)}px`,
          }}
        >
          <code className="block min-w-fit">
            {lines.map((line, index) => (
              <span
                key={index}
                className={cn(
                  "flex gap-5 border-s-2 border-transparent ps-3.5 pe-5",
                  highlighted.has(index + 1) && "border-brand bg-brand/12"
                )}
              >
                {showLineNumbers && (
                  <span
                    aria-hidden="true"
                    className="w-7 shrink-0 text-end text-code-gutter select-none"
                  >
                    {index + 1}
                  </span>
                )}
                <span className="whitespace-pre">
                  {line.length ? line : " "}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}
