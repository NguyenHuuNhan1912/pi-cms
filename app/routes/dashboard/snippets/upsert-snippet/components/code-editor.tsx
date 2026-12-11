import { cn } from "~/lib/utils"
import { Loader2Icon, WandSparklesIcon } from "lucide-react"
import { useRef, useState, type ReactNode, type Ref } from "react"
import { useTranslation } from "react-i18next"

import { CodeThemeSelect } from "~/components/common/code-theme-select"
import { CopyButton } from "~/components/common/copy-button"
import { LanguageBadge } from "~/components/common/resource-badges"
import { Button } from "~/components/ui/button"
import { useCodeTokens } from "~/hooks/use-code-tokens"
import { codeFormatter } from "~/lib/prettier"
import type { TCodeTheme } from "~/lib/shiki"
import { toast } from "~/lib/toast"
import type { ECodeLanguage } from "~/shared/enums/common.enum"
import { useUiStore } from "~/stores/ui.store"

/**
 * Replaces the whole textarea text as if typed, so Ctrl+Z restores the
 * code from before formatting. Falls back to `onChange` (no undo step).
 */
function replaceText(
  textarea: HTMLTextAreaElement | null,
  text: string,
  onChange: (value: string) => void
) {
  if (textarea) {
    textarea.focus()
    textarea.select()
    // Deprecated but still the only way to keep the native undo stack
    if (document.execCommand("insertText", false, text)) {
      textarea.setSelectionRange(0, 0)
      return
    }
  }
  onChange(text)
}

/** Prettier "Format" action of the editor (Shift+Alt+F in the textarea). */
function useFormatCode(
  value: string,
  language: ECodeLanguage,
  onChange: (value: string) => void,
  textarea: () => HTMLTextAreaElement | null
) {
  const { t } = useTranslation()
  const [formatting, setFormatting] = useState(false)

  const formatCode = async () => {
    if (formatting || !value.trim()) return
    setFormatting(true)
    try {
      const formatted = await codeFormatter.format(value, language)
      if (formatted !== value) replaceText(textarea(), formatted, onChange)
    } catch (error) {
      const line = codeFormatter.errorLine(error)
      toast.error(
        line ? t("codeFormat.failedAt", { line }) : t("codeFormat.failed")
      )
    } finally {
      setFormatting(false)
    }
  }

  return {
    canFormat: codeFormatter.canFormat(language),
    formatting,
    formatCode,
  }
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
  /** Code theme of this editor (e.g. the snippet's); the user's setting when unset. */
  theme?: TCodeTheme
  /** With `theme`: the header picker changes it instead of the setting. */
  onThemeChange?: (value: TCodeTheme) => void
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
  theme,
  onThemeChange,
  actions,
  placeholder,
  minLines = 6,
  invalid,
  describedBy,
  textareaRef,
  ...props
}: ICodeEditorProps) {
  const { t } = useTranslation()
  const codeFontSize = useUiStore((state) => state.codeFontSize)
  const highlighted = useCodeTokens(value, language, theme)
  const tokens = highlighted?.tokens
  const surface = highlighted?.surface
  // `textareaRef` belongs to the caller (react-hook-form); find ours from here
  const rootRef = useRef<HTMLDivElement>(null)
  const { canFormat, formatting, formatCode } = useFormatCode(
    value,
    language,
    onChange,
    () => rootRef.current?.querySelector("textarea") ?? null
  )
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
      ref={rootRef}
      className={cn(
        "overflow-hidden rounded-lg border bg-code text-code-foreground transition-[box-shadow,border-color]",
        invalid
          ? "border-error-border ring-3 ring-error-bg"
          : "border-code-border focus-within:border-ring focus-within:ring-3 focus-within:ring-ring-soft"
      )}
      // A picked theme brings its own background (border stays for focus)
      style={surface?.body}
    >
      <div className="dark">
        <div
          className="flex h-11 items-center justify-between gap-3 border-b border-grey-500/16 bg-code-head ps-4 pe-2"
          style={surface?.head}
        >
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
            <CodeThemeSelect value={theme} onChange={onThemeChange} />
            {canFormat && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!value.trim() || formatting}
                onClick={formatCode}
                title={t("codeFormat.hint")}
                aria-keyshortcuts="Shift+Alt+F"
                className="border-grey-500/24 bg-transparent text-grey-400 shadow-none hover:bg-grey-500/16 hover:text-grey-100"
              >
                {formatting ? (
                  <Loader2Icon className="animate-spin" aria-hidden="true" />
                ) : (
                  <WandSparklesIcon aria-hidden="true" />
                )}
                {t("actions.format")}
              </Button>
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
                  // Shift+Alt+F formats, as in VS Code (`code` ignores layout)
                  if (
                    canFormat &&
                    event.shiftKey &&
                    event.altKey &&
                    event.code === "KeyF"
                  ) {
                    event.preventDefault()
                    void formatCode()
                    return
                  }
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
