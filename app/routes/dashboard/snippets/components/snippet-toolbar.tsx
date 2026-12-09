import {
  ArrowDownUpIcon,
  CodeIcon,
  FolderIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "~/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { useDebounceValue } from "~/hooks/use-debounce-value"
import { CODE_LANGUAGE_META } from "~/shared/constants/common.constant"
import { ECodeLanguage } from "~/shared/enums/common.enum"
import type { TSnippetSort } from "~/shared/models/snippet.model"

import { isTypingTarget } from "../utils"
import { TagFilter } from "./tag-filter"
import { SNIPPET_SORTS, type useSnippetFilters } from "./use-snippet-filters"

const ALL = "all"

interface ISnippetToolbarProps {
  filters: ReturnType<typeof useSnippetFilters>
}

/** Search ("/" to focus), language, category, tags, sort and Clear. */
export function SnippetToolbar({ filters }: ISnippetToolbarProps) {
  const { t } = useTranslation("snippets")
  const { categories } = useLookups()
  const inputRef = useRef<HTMLInputElement>(null)
  const { keyword, setFilters } = filters

  // Local input state, pushed to the URL after typing pauses
  const [search, setSearch] = useState(keyword)
  const debounced = useDebounceValue(search, 300)
  useEffect(() => {
    if (debounced.trim() !== keyword)
      setFilters({ keyword: debounced }, { replace: true })
  }, [debounced])
  // URL changed elsewhere (Clear, back button): adjust during render
  const [prevKeyword, setPrevKeyword] = useState(keyword)
  if (prevKeyword !== keyword) {
    setPrevKeyword(keyword)
    setSearch((current) => (current.trim() === keyword ? current : keyword))
  }

  // "/" focuses the search box
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey) return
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
  }, [])

  const languageItems = [
    { value: ALL, label: t("filters.allLanguages") },
    ...Object.values(ECodeLanguage).map((language) => ({
      value: language,
      label: CODE_LANGUAGE_META[language].label,
    })),
  ]
  const categoryItems = [
    { value: ALL, label: t("filters.allCategories") },
    ...categories.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ]
  const sortItems = (Object.keys(SNIPPET_SORTS) as TSnippetSort[]).map(
    (sort) => ({ value: sort, label: t(`sort.${sort}`) })
  )

  return (
    <div className="flex flex-wrap items-center gap-2 p-4 max-sm:px-0 max-sm:pt-3 max-sm:pb-0">
      <label className="flex h-10 w-full items-center gap-2 overflow-hidden rounded-md border border-input bg-card px-3 text-muted-foreground transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring-soft sm:h-9 sm:w-[300px]">
        <SearchIcon className="size-4 shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSearch("")
              event.currentTarget.blur()
            }
          }}
          placeholder={t("filters.searchPlaceholder")}
          aria-label={t("filters.searchLabel")}
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-placeholder [&::-webkit-search-cancel-button]:hidden"
        />
        {!search && (
          <kbd className="hidden h-5 items-center rounded-xs border border-border bg-card px-1.5 font-mono text-[11px] font-medium text-muted-foreground sm:inline-flex">
            /
          </kbd>
        )}
      </label>

      <Select
        items={languageItems}
        value={filters.language ?? ALL}
        onValueChange={(value) =>
          setFilters({
            language: value === ALL ? null : (value as ECodeLanguage),
          })
        }
      >
        <SelectTrigger
          aria-label={t("filters.language")}
          className="flex-1 gap-2 sm:w-[160px] sm:flex-none"
        >
          <CodeIcon
            className="size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <SelectValue className="truncate" />
        </SelectTrigger>
        <SelectContent>
          {languageItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        items={categoryItems}
        value={filters.categoryId ?? ALL}
        onValueChange={(value) =>
          setFilters({ categoryId: value === ALL ? null : (value as string) })
        }
      >
        <SelectTrigger
          aria-label={t("filters.category")}
          className="flex-1 gap-2 sm:w-[170px] sm:flex-none"
        >
          <FolderIcon
            className="size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <SelectValue className="truncate" />
        </SelectTrigger>
        <SelectContent>
          {categoryItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <TagFilter
        value={filters.tags}
        onChange={(tags) => setFilters({ tags })}
      />

      <span className="hidden flex-1 lg:block" />

      <Select
        items={sortItems}
        value={filters.sort}
        onValueChange={(value) => setFilters({ sort: value as TSnippetSort })}
      >
        <SelectTrigger
          aria-label={t("filters.sort")}
          className="gap-2 sm:min-w-[170px]"
        >
          <ArrowDownUpIcon
            className="size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="hidden text-muted-foreground sm:inline">
            {t("filters.sortPrefix")}
          </span>
          <SelectValue className="hidden truncate sm:flex" />
        </SelectTrigger>
        <SelectContent className="min-w-44">
          {sortItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="ghost"
        disabled={!filters.hasFilters}
        onClick={() => {
          setSearch("")
          filters.clearFilters()
        }}
      >
        <XIcon aria-hidden="true" />
        {t("common:actions.clear")}
      </Button>
    </div>
  )
}
