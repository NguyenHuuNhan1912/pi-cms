import { cn } from "~/lib/utils"
import { useEffect, useState, type ReactNode, type Ref } from "react"
import type { ThemedToken } from "shiki/core"

import { CopyButton } from "~/components/common/copy-button"
import { LanguageBadge } from "~/components/common/resource-badges"
import { CODE_THEME, getHighlighter } from "~/lib/shiki"
import { CODE_LANGUAGE_META } from "~/shared/constants/common.constant"
import type { ECodeLanguage } from "~/shared/enums/common.enum"
import { useUiStore } from "~/stores/ui.store"

/** Shiki tokens for the editor's highlight layer (`null` while loading). */
function useTokens(code: string, language: ECodeLanguage) {
  const [tokens, setTokens] = useState<ThemedToken[][] | null>(null)
  useEffect(() => {
    let active = true
    getHighlighter()
      .then((highlighter) => {
        if (!active) return
        const lang = CODE_LANGUAGE_META[language].shiki
        setTokens(
          highlighter.codeToTokens(code, {
            lang: highlighter.getLoadedLanguages().includes(lang)
              ? lang
              : "text",
            theme: CODE_THEME,
          }).tokens
        )
      })
      .catch(() => active && setTokens(null))
    return () => {
      active = false
    }
  }, [code, language])
  return tokens
}

interface ICodeEditorProps {
  id?: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  language: ECodeLanguage
  fileName: string
  onFileNameChange?: (value: string) => void
  fileNameLabel: string
  fileNamePlaceholder?: string
  /** Header controls before the copy button (e.g. a language select). */
  actions?: ReactNode
  placeholder?: string
  minLines?: number
  invalid?: boolean
  describedBy?: string
  "aria-label"?: string
  textareaRef?: Ref<HTMLTextAreaElement>
}

/**
 * Code input on the dark code surface: a transparent textarea over a
 * shiki-highlighted layer, with line numbers and an editable file name.
 */
export function CodeEditor({
  id,
  value,
  onChange,
  onBlur,
  language,
  fileName,
  onFileNameChange,
  fileNameLabel,
  fileNamePlaceholder,
  actions,
  placeholder,
  minLines = 6,
  invalid,
  describedBy,
  textareaRef,
  ...props
}: ICodeEditorProps) {
  const codeFontSize = useUiStore((state) => state.codeFontSize)
  const tokens = useTokens(value, language)
  const lines = value.split("\n")
  const lineCount = Math.max(lines.length, minLines)
  const lineHeight = `${Math.round(codeFontSize * 1.7)}px`

  // Tokens can lag one render behind the text; fall back to plain lines
  const rows =
    tokens && tokens.length === lines.length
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
      : lines.map((line) => [line])

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-code text-code-foreground transition-[box-shadow,border-color]",
        invalid
          ? "border-error-border ring-3 ring-error-bg"
          : "border-code-border focus-within:border-ring focus-within:ring-3 focus-within:ring-ring-soft"
      )}
    >
      <div className="dark">
        <div className="flex h-11 items-center justify-between gap-3 border-b border-grey-500/16 bg-code-head ps-4 pe-2">
          <span className="flex min-w-0 flex-1 items-center gap-2 font-mono text-xs text-grey-400">
            <LanguageBadge
              language={language}
              short
              className="h-5 rounded-xs px-1.5 text-[10.5px] font-semibold"
            />
            {onFileNameChange ? (
              <input
                value={fileName}
                onChange={(event) => onFileNameChange(event.target.value)}
                aria-label={fileNameLabel}
                placeholder={fileNamePlaceholder}
                spellCheck={false}
                className="-ms-1 h-7 min-w-0 flex-1 rounded-xs bg-transparent px-1 text-grey-400 outline-none placeholder:text-grey-600 hover:bg-grey-500/8 focus-visible:bg-grey-500/12 focus-visible:text-grey-100"
              />
            ) : (
              <span className="truncate">{fileName}</span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-2">
            {actions}
            {actions && (
              <span aria-hidden="true" className="h-4 w-px bg-grey-500/24" />
            )}
            <CopyButton
              text={value}
              variant="outline"
              size="xs"
              disabled={!value}
              className="border-grey-500/24 bg-transparent text-grey-400 shadow-none hover:bg-grey-500/16 hover:text-grey-100"
            />
          </span>
        </div>

        <div
          className="overflow-x-auto py-4 font-mono"
          style={{ fontSize: codeFontSize, lineHeight }}
        >
          <div className="flex min-w-fit">
            <div
              aria-hidden="true"
              className="ms-4 me-5 w-7 shrink-0 text-end text-code-gutter select-none"
            >
              {Array.from({ length: lineCount }, (_, index) => (
                <div key={index}>{index + 1}</div>
              ))}
            </div>
            <div className="relative grid min-w-0 flex-1 pe-5">
              <pre
                aria-hidden="true"
                className="pointer-events-none col-start-1 row-start-1 m-0 font-[inherit] whitespace-pre"
              >
                {value ? (
                  rows.map((line, index) => (
                    <div key={index}>{line.length ? line : " "}</div>
                  ))
                ) : (
                  <div className="text-grey-600">{placeholder}</div>
                )}
              </pre>
              <textarea
                id={id}
                ref={textareaRef}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onBlur={onBlur}
                onKeyDown={(event) => {
                  // Tab indents with two spaces; Esc then Tab leaves the editor
                  if (event.key !== "Tab" || event.shiftKey) return
                  if (event.currentTarget.dataset.escaped === "true") return
                  event.preventDefault()
                  const target = event.currentTarget
                  const { selectionStart, selectionEnd } = target
                  const next = `${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`
                  onChange(next)
                  requestAnimationFrame(() =>
                    target.setSelectionRange(
                      selectionStart + 2,
                      selectionStart + 2
                    )
                  )
                }}
                onKeyUp={(event) => {
                  event.currentTarget.dataset.escaped = String(
                    event.key === "Escape"
                  )
                }}
                rows={lineCount}
                cols={1}
                wrap="off"
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                aria-label={props["aria-label"]}
                className="col-start-1 row-start-1 m-0 min-w-0 resize-none overflow-hidden border-0 bg-transparent p-0 font-[inherit] whitespace-pre text-transparent caret-grey-100 outline-none selection:bg-brand/35 selection:text-transparent"
                style={{ lineHeight }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
