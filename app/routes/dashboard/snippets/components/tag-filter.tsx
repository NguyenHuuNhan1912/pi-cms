import { cn } from "~/lib/utils"
import { CheckIcon, SearchIcon, TagIcon } from "lucide-react"
import { useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "~/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"

interface ITagFilterProps {
  value: string[]
  onChange: (tags: string[]) => void
  className?: string
}

/** Dashed "Tags" trigger with the selected tags; multi-select popover. */
export function TagFilter({ value, onChange, className }: ITagFilterProps) {
  const { t } = useTranslation("snippets")
  const { tags } = useLookups()
  const [query, setQuery] = useState("")
  const visible = tags.filter((tag) =>
    tag.name.includes(query.trim().toLowerCase().replace(/^#/, ""))
  )

  const toggle = (name: string) =>
    onChange(
      value.includes(name)
        ? value.filter((item) => item !== name)
        : [...value, name]
    )

  return (
    <Popover onOpenChange={(open) => !open && setQuery("")}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className={cn(
              "flex h-9 items-center gap-2 rounded-md border border-dashed border-input bg-card ps-3 pe-2.5 text-sm text-foreground transition-colors outline-none hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring-soft aria-expanded:bg-accent",
              className
            )}
          />
        }
      >
        <TagIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        {t("filters.tags")}
        {value.length > 0 && (
          <>
            <span
              aria-hidden="true"
              className="mx-0.5 w-px self-stretch bg-border"
            />
            {value.length > 2 ? (
              <SelectedChip>
                {t("filters.tagsSelected", { count: value.length })}
              </SelectedChip>
            ) : (
              value.map((tag) => <SelectedChip key={tag}>{tag}</SelectedChip>)
            )}
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 gap-0 p-0">
        <div className="flex items-center gap-2 border-b border-border px-3">
          <SearchIcon
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("filters.searchTags")}
            aria-label={t("filters.searchTags")}
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-placeholder"
          />
        </div>
        <div className="max-h-64 overflow-y-auto p-1" role="group">
          {visible.length === 0 && (
            <p className="px-2 py-6 text-center text-body-sm text-muted-foreground">
              {t("filters.noTags")}
            </p>
          )}
          {visible.map((tag) => {
            const checked = value.includes(tag.name)
            return (
              <button
                key={tag.id}
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                onClick={() => toggle(tag.name)}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-start text-sm outline-none hover:bg-accent focus-visible:bg-accent"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-xs border",
                    checked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-card"
                  )}
                >
                  {checked && <CheckIcon className="size-3" />}
                </span>
                <span className="flex-1 truncate">#{tag.name}</span>
                <span className="text-xs text-muted-foreground">
                  {tag.resourceCount}
                </span>
              </button>
            )
          })}
        </div>
        {value.length > 0 && (
          <div className="border-t border-border p-1">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => onChange([])}
            >
              {t("filters.clearTags")}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

function SelectedChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center rounded-sm bg-green-bg px-2 text-xs leading-4 font-semibold whitespace-nowrap text-green-fg">
      {children}
    </span>
  )
}
