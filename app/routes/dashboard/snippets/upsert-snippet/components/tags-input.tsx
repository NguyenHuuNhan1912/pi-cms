import { cn } from "~/lib/utils"
import { useId, useState, type Ref } from "react"
import { useTranslation } from "react-i18next"

import { TagChip } from "~/components/common/resource-badges"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"

/** `#React Hooks` → `react-hooks`. */
const normalizeTag = (value: string) =>
  value
    .trim()
    .replace(/^#+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9.+-]+/g, "-")
    .replace(/^-+|-+$/g, "")

interface ITagsInputProps {
  id?: string
  value: string[]
  onChange: (tags: string[]) => void
  onBlur?: () => void
  max: number
  invalid?: boolean
  describedBy?: string
  inputRef?: Ref<HTMLInputElement>
}

/** Chips + inline input; Enter or comma adds, Backspace removes the last. */
export function TagsInput({
  id,
  value,
  onChange,
  onBlur,
  max,
  invalid,
  describedBy,
  inputRef,
}: ITagsInputProps) {
  const { t } = useTranslation("snippets")
  const { tags } = useLookups()
  const listId = useId()
  const [draft, setDraft] = useState("")
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const full = value.length >= max

  const query = normalizeTag(draft)
  const suggestions = full
    ? []
    : tags
        .filter((tag) => !value.includes(tag.name))
        .filter((tag) => !query || tag.name.includes(query))
        .slice(0, 6)
  const showList = open && suggestions.length > 0

  const add = (raw: string) => {
    const tag = normalizeTag(raw)
    if (tag && !value.includes(tag) && !full) onChange([...value, tag])
    setDraft("")
    setActive(-1)
  }

  return (
    <div className="relative">
      <div
        className={cn(
          "flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border bg-card px-2 py-1.5 transition-[color,box-shadow]",
          invalid
            ? "border-error-border ring-3 ring-error-bg"
            : "border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring-soft"
        )}
      >
        {value.map((tag) => (
          <TagChip
            key={tag}
            name={tag}
            onRemove={() => onChange(value.filter((item) => item !== tag))}
          />
        ))}
        <input
          id={id}
          ref={inputRef}
          value={draft}
          disabled={full}
          onChange={(event) => {
            const next = event.target.value
            if (next.endsWith(",")) add(next.slice(0, -1))
            else {
              setDraft(next)
              setActive(-1)
              setOpen(true)
            }
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false)
            if (draft.trim()) add(draft)
            onBlur?.()
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              // A highlighted suggestion wins; otherwise add what was typed
              if (showList && suggestions[active]) add(suggestions[active].name)
              else if (query) add(draft)
            } else if (event.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1))
            } else if (event.key === "ArrowDown" && showList) {
              event.preventDefault()
              setActive((index) => (index + 1) % suggestions.length)
            } else if (event.key === "ArrowUp" && showList) {
              event.preventDefault()
              setActive(
                (index) => (index <= 0 ? suggestions.length : index) - 1
              )
            } else if (event.key === "Escape") {
              setOpen(false)
            }
          }}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && suggestions[active]
              ? `${listId}-${suggestions[active].id}`
              : undefined
          }
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-label={t("form.addTag")}
          placeholder={full ? t("form.tagsFull") : t("form.addTagPlaceholder")}
          className="h-[22px] min-w-20 flex-1 bg-transparent text-body-sm text-foreground outline-none placeholder:text-placeholder disabled:cursor-not-allowed"
        />
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label={t("form.tagSuggestions")}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
        >
          {suggestions.map((tag, index) => (
            <li
              key={tag.id}
              id={`${listId}-${tag.id}`}
              role="option"
              aria-selected={index === active}
              // Keep focus in the input
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => add(tag.name)}
              onMouseEnter={() => setActive(index)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm",
                index === active && "bg-accent"
              )}
            >
              <span>#{tag.name}</span>
              <span className="text-xs text-muted-foreground">
                {tag.resourceCount}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
