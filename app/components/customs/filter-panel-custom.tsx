import { SearchIcon, type LucideIcon } from "lucide-react"
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { useDebounceValue } from "~/hooks/use-debounce-value"
import { cn } from "~/lib/utils"

/** Value of the "All …" option a select can prepend. */
export const FILTER_ALL = "all"

export interface IFilterOption {
  value: string
  label: string
  /** Colored square before the label (categories). */
  color?: string
}

interface IBaseFilterField {
  /** React key; unique within the panel. */
  key: string
  className?: string
}

export interface IKeywordFilterField extends IBaseFilterField {
  type: "keyword"
  value: string
  onChange: (value: string) => void
  placeholder?: string
  "aria-label": string
  /** Calls `onChange` once typing pauses this long (ms). */
  debounceMs?: number
  /** A key that focuses the box from anywhere on the page, e.g. "/". */
  shortcut?: string
}

export interface ISelectFilterField extends IBaseFilterField {
  type: "select"
  /** `null` = the "All" option. */
  value: string | null
  onChange: (value: string | null) => void
  options: IFilterOption[]
  "aria-label": string
  /** Prepends an "All …" option that maps to `null`. */
  allLabel?: string
  icon?: LucideIcon
  /** Muted text before the value, e.g. "Sort:". */
  prefix?: string
  contentClassName?: string
}

/** Pushes the next fields to the end of the row (≥ 1024 px). */
export interface ISpacerFilterField extends IBaseFilterField {
  type: "spacer"
}

/** Anything else: tag picker, Clear button, result count… (`className` unused). */
export interface ICustomFilterField extends IBaseFilterField {
  type: "custom"
  render: ReactNode
}

export type TFilterField =
  | IKeywordFilterField
  | ISelectFilterField
  | ISpacerFilterField
  | ICustomFilterField

interface IFilterPanelCustomProps {
  fields: TFilterField[]
  className?: string
  "aria-label"?: string
}

/** True when the event comes from a text field, where a shortcut must not fire. */
const isTypingTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  )
}

function KeywordField({ field }: { field: IKeywordFilterField }) {
  const { value, onChange, debounceMs, shortcut } = field
  const inputRef = useRef<HTMLInputElement>(null)

  // With a debounce the box keeps its own text and reports it after a pause
  const [text, setText] = useState(value)
  const debounced = useDebounceValue(text, debounceMs ?? 0)
  useEffect(() => {
    if (debounceMs && debounced.trim() !== value.trim()) onChange(debounced)
  }, [debounced])
  // Value changed from outside (Clear, back button): adjust during render
  const [prevValue, setPrevValue] = useState(value)
  if (prevValue !== value) {
    setPrevValue(value)
    setText((current) => (current.trim() === value.trim() ? current : value))
  }

  useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== shortcut || event.metaKey || event.ctrlKey) return
      if (
        isTypingTarget(event.target) ||
        document.querySelector("[role=dialog]")
      )
        return
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [shortcut])

  const change = (next: string) => {
    setText(next)
    if (!debounceMs) onChange(next)
  }

  return (
    <InputGroup className={cn("w-full sm:w-[280px]", field.className)}>
      <InputGroupAddon className="ps-3">
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        type="search"
        value={text}
        onChange={(event) => change(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            change("")
            event.currentTarget.blur()
          }
        }}
        placeholder={field.placeholder}
        aria-label={field["aria-label"]}
        className="[&::-webkit-search-cancel-button]:hidden"
      />
      {shortcut && !text && (
        <InputGroupAddon align="inline-end" className="max-sm:hidden">
          <kbd className="inline-flex h-5 items-center rounded-xs border border-border bg-card px-1.5 font-mono text-[11px] font-medium text-muted-foreground">
            {shortcut}
          </kbd>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

function SelectField({ field }: { field: ISelectFilterField }) {
  const Icon = field.icon
  const options = field.allLabel
    ? [{ value: FILTER_ALL, label: field.allLabel }, ...field.options]
    : field.options

  return (
    <Select
      items={options}
      value={field.value ?? FILTER_ALL}
      onValueChange={(value) =>
        field.onChange(
          !value || (field.allLabel && value === FILTER_ALL)
            ? null
            : String(value)
        )
      }
    >
      <SelectTrigger
        aria-label={field["aria-label"]}
        className={cn("gap-2 sm:w-[170px]", field.className)}
      >
        {Icon && (
          <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
        )}
        {field.prefix && (
          <span className="hidden text-muted-foreground sm:inline">
            {field.prefix}
          </span>
        )}
        <SelectValue className="truncate" />
      </SelectTrigger>
      <SelectContent className={field.contentClassName}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {"color" in option && option.color && (
              <span
                aria-hidden="true"
                className="size-2 rounded-[2px]"
                style={{ background: option.color }}
              />
            )}
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/**
 * Shared filter row: keyword box, selects, a spacer and custom pieces, laid
 * out the same on every list page. Values are controlled by the page (URL or
 * state), so the panel works with any data source.
 */
export function FilterPanelCustom({
  fields,
  className,
  "aria-label": ariaLabel,
}: IFilterPanelCustomProps) {
  const { t } = useTranslation()
  return (
    <div
      role="search"
      aria-label={ariaLabel ?? t("filters.label")}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {fields.map((field) => {
        switch (field.type) {
          case "keyword":
            return <KeywordField key={field.key} field={field} />
          case "select":
            return <SelectField key={field.key} field={field} />
          case "spacer":
            return (
              <span
                key={field.key}
                aria-hidden="true"
                className={cn("hidden flex-1 lg:block", field.className)}
              />
            )
          case "custom":
            return <Fragment key={field.key}>{field.render}</Fragment>
        }
      })}
    </div>
  )
}
