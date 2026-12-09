import { cn } from "~/lib/utils"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CopyIcon,
  StarIcon,
} from "lucide-react"
import type { MouseEvent, ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import {
  CategoryBadge,
  LanguageBadge,
  TagList,
} from "~/components/common/resource-badges"
import { Button } from "~/components/ui/button"
import { Checkbox } from "~/components/ui/checkbox"
import { Skeleton } from "~/components/ui/skeleton"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ISnippet, TSnippetSort } from "~/shared/models/snippet.model"

import {
  handleSnippetShortcut,
  SnippetActionsMenu,
} from "./snippet-actions-menu"
import type { ISnippetActions } from "./use-snippet-actions"

/** Clicks on these never open the row. */
const INTERACTIVE =
  "a,button,input,label,[role=checkbox],[role=menu],[role=menuitem]"

export function isRowClick(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement
  return event.currentTarget.contains(target) && !target.closest(INTERACTIVE)
}

interface ISnippetTableProps {
  items: ISnippet[]
  loading?: boolean
  pageSize: number
  selected: Set<string>
  onSelectedChange: (selected: Set<string>) => void
  sort: TSnippetSort
  onSortChange: (sort: TSnippetSort) => void
  actions: ISnippetActions
  empty?: ReactNode
}

const TH =
  "border-b border-border px-3 py-2.5 text-start text-xs leading-4 font-semibold whitespace-nowrap text-muted-foreground"
const TD = "px-3 py-3.5 align-middle"
/** Description and Tags need room: from 1280 px. */
const WIDE = "hidden xl:table-cell"

export function SnippetTable({
  items,
  loading,
  pageSize,
  selected,
  onSelectedChange,
  sort,
  onSortChange,
  actions,
  empty,
}: ISnippetTableProps) {
  const { t, i18n } = useTranslation("snippets")
  const { getCategory } = useLookups()
  const lang = i18n.resolvedLanguage ?? "en"

  const pageIds = items.map((item) => item.id)
  const selectedOnPage = pageIds.filter((id) => selected.has(id)).length
  const allSelected = items.length > 0 && selectedOnPage === items.length

  const toggleAll = () => {
    const next = new Set(selected)
    pageIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)))
    onSelectedChange(next)
  }
  const toggleOne = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onSelectedChange(next)
  }

  const sortedByUpdate = sort === "updated" || sort === "oldest"
  const SortIcon = sort === "oldest" ? ChevronUpIcon : ChevronDownIcon

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm leading-5">
        <thead>
          <tr className="bg-muted">
            <th scope="col" className={cn(TH, "w-10 pe-0")}>
              <Checkbox
                checked={allSelected}
                indeterminate={selectedOnPage > 0 && !allSelected}
                onCheckedChange={toggleAll}
                aria-label={t("common:table.selectAll")}
                disabled={!items.length}
              />
            </th>
            <th scope="col" className={TH}>
              {t("columns.name")}
            </th>
            <th scope="col" className={cn(TH, WIDE)}>
              {t("columns.description")}
            </th>
            <th scope="col" className={TH}>
              {t("columns.language")}
            </th>
            <th scope="col" className={TH}>
              {t("columns.category")}
            </th>
            <th scope="col" className={cn(TH, WIDE)}>
              {t("columns.tags")}
            </th>
            <th
              scope="col"
              className={TH}
              aria-sort={
                sortedByUpdate
                  ? sort === "oldest"
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              <button
                type="button"
                onClick={() =>
                  onSortChange(sort === "updated" ? "oldest" : "updated")
                }
                className="inline-flex items-center gap-1 rounded-xs outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {t("columns.updatedAt")}
                <SortIcon
                  className={cn("size-3.5", !sortedByUpdate && "opacity-40")}
                  aria-hidden="true"
                />
              </button>
            </th>
            <th scope="col" className={cn(TH, "text-end")}>
              {t("common:table.actions")}
            </th>
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: Math.min(pageSize, 8) }, (_, index) => (
              <tr key={index} className="border-b border-border last:border-0">
                <td className={cn(TD, "pe-0")}>
                  <Skeleton className="size-4 rounded-xs" />
                </td>
                <td className={TD}>
                  <Skeleton className="h-4 w-32" />
                </td>
                <td className={cn(TD, WIDE)}>
                  <Skeleton className="h-4 w-52" />
                </td>
                <td className={TD}>
                  <Skeleton className="h-5 w-20" />
                </td>
                <td className={TD}>
                  <Skeleton className="h-5 w-20" />
                </td>
                <td className={cn(TD, WIDE)}>
                  <Skeleton className="h-5 w-16" />
                </td>
                <td className={TD}>
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className={TD}>
                  <Skeleton className="ms-auto h-8 w-16" />
                </td>
              </tr>
            ))}

          {!loading && items.length === 0 && (
            <tr>
              <td colSpan={8}>{empty}</td>
            </tr>
          )}

          {!loading &&
            items.map((snippet) => {
              const category = getCategory(snippet.categoryId)
              const isSelected = selected.has(snippet.id)
              return (
                <tr
                  key={snippet.id}
                  tabIndex={0}
                  aria-selected={isSelected}
                  onClick={(event) =>
                    isRowClick(event) && actions.view(snippet)
                  }
                  onKeyDown={(event) =>
                    handleSnippetShortcut(event, snippet, actions)
                  }
                  className={cn(
                    "group/row cursor-pointer border-b border-border outline-none last:border-0 hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:shadow-[inset_2px_0_0_var(--ring)]",
                    isSelected && "bg-muted hover:bg-muted"
                  )}
                >
                  <td className={cn(TD, "w-10 pe-0")}>
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(snippet.id)}
                      aria-label={t("list.selectSnippet", {
                        name: snippet.name,
                      })}
                    />
                  </td>
                  <td className={TD}>
                    <span className="inline-flex items-center gap-1.5">
                      <Link
                        to={PATHS.SNIPPET_DETAIL(snippet.id)}
                        className="font-mono text-[13.5px] font-semibold text-foreground outline-none hover:underline focus-visible:underline"
                      >
                        {snippet.name}
                      </Link>
                      <FavoriteToggle
                        snippet={snippet}
                        onToggle={() => actions.toggleFavorite(snippet)}
                      />
                    </span>
                  </td>
                  <td className={cn(TD, WIDE)}>
                    <span className="block max-w-[220px] truncate text-muted-foreground">
                      {snippet.description}
                    </span>
                  </td>
                  <td className={TD}>
                    <LanguageBadge language={snippet.language} />
                  </td>
                  <td className={TD}>
                    {category && (
                      <CategoryBadge
                        name={category.name}
                        color={category.color}
                      />
                    )}
                  </td>
                  <td className={cn(TD, WIDE)}>
                    <TagList tags={snippet.tags} max={1} className="gap-1" />
                  </td>
                  <td className={TD}>
                    <time
                      dateTime={snippet.updatedAt}
                      className="text-body-sm whitespace-nowrap text-muted-foreground"
                    >
                      {dateHelper.formatRelative(snippet.updatedAt, lang)}
                    </time>
                  </td>
                  <td className={cn(TD, "text-end")}>
                    <div className="flex justify-end gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("list.copyCodeOf", {
                          name: snippet.name,
                        })}
                        className="text-muted-foreground"
                        onClick={() => actions.copyCode(snippet)}
                      >
                        <CopyIcon aria-hidden="true" />
                      </Button>
                      <SnippetActionsMenu snippet={snippet} actions={actions} />
                    </div>
                  </td>
                </tr>
              )
            })}
        </tbody>
      </table>
    </div>
  )
}

interface IFavoriteToggleProps {
  snippet: ISnippet
  onToggle: () => void
  className?: string
}

/** Filled amber star on favorites; an outline star appears on row hover. */
export function FavoriteToggle({
  snippet,
  onToggle,
  className,
}: IFavoriteToggleProps) {
  const { t } = useTranslation("snippets")
  return (
    <button
      type="button"
      aria-pressed={snippet.isFavorite}
      aria-label={
        snippet.isFavorite
          ? t("detail.removeFavorite")
          : t("detail.addFavorite")
      }
      onClick={onToggle}
      className={cn(
        "flex rounded-xs outline-none focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring",
        snippet.isFavorite
          ? "text-warning-solid"
          : "text-muted-foreground opacity-0 group-hover/row:opacity-100 group-focus-visible/row:opacity-100 hover:text-warning-solid",
        className
      )}
    >
      <StarIcon
        className={cn("size-4", snippet.isFavorite && "fill-current")}
        aria-hidden="true"
      />
    </button>
  )
}
