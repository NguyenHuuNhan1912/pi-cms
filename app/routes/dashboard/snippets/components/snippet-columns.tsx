import type { ColumnDef } from "@tanstack/react-table"
import type { TFunction } from "i18next"
import { ChevronDownIcon, ChevronUpIcon, CopyIcon } from "lucide-react"
import { Link } from "react-router"

import {
  CategoryBadge,
  LanguageBadge,
  TagList,
} from "~/components/common/resource-badges"
import { createSelectColumn } from "~/components/customs/table-custom/select-column"
import { Button } from "~/components/ui/button"
import { UserAvatar } from "~/components/common/user-avatar"
import { Skeleton } from "~/components/ui/skeleton"
import { dateHelper } from "~/helpers/date.helper"
import type { IDisplayUser } from "~/hooks/use-snippet-author"
import { cn } from "~/lib/utils"
import { PATHS } from "~/shared/constants/routes.constant"
import type { TTableFeatures } from "~/shared/constants/table.constant"
import type { ISnippet, TSnippetSort } from "~/shared/models/snippet.model"
import type { ICategory } from "~/shared/models/taxonomy.model"

import { FavoriteToggle } from "./favorite-toggle"
import { SnippetActionsMenu } from "./snippet-actions-menu"
import type { ISnippetActions } from "./use-snippet-actions"

/** Description and Tags need room: from 1280 px. */
const WIDE = "hidden xl:table-cell"
/** Creator: from 768 px. */
const MEDIUM = "hidden md:table-cell"

interface ISnippetColumnsOptions {
  t: TFunction<"snippets">
  lang: string
  getCategory: (id: string) => ICategory | undefined
  /** `created_by` → avatar and name. */
  getAuthor: (createdBy: string | null) => IDisplayUser | undefined
  actions: ISnippetActions
  sort: TSnippetSort
  onSortChange: (sort: TSnippetSort) => void
}

/** Columns of the snippet list (`TableCustom`). */
export function getSnippetColumns({
  t,
  lang,
  getCategory,
  getAuthor,
  actions,
  sort,
  onSortChange,
}: ISnippetColumnsOptions): ColumnDef<TTableFeatures, ISnippet>[] {
  const sortedByUpdate = sort === "updated" || sort === "oldest"
  const SortIcon = sort === "oldest" ? ChevronUpIcon : ChevronDownIcon

  return [
    createSelectColumn<ISnippet>({
      all: t("common:table.selectAll"),
      row: (snippet) => t("list.selectSnippet", { name: snippet.name }),
    }),
    {
      id: "name",
      header: () => t("columns.name"),
      meta: { skeleton: <Skeleton className="h-4 w-32" /> },
      cell: ({ row: { original: snippet } }) => (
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
            readOnly={!actions.canManage}
          />
        </span>
      ),
    },
    {
      id: "description",
      header: () => t("columns.description"),
      meta: { className: WIDE, skeleton: <Skeleton className="h-4 w-52" /> },
      cell: ({ row }) => (
        <span className="block max-w-[220px] truncate text-muted-foreground">
          {row.original.description}
        </span>
      ),
    },
    {
      id: "language",
      header: () => t("columns.language"),
      meta: { skeleton: <Skeleton className="h-5 w-20" /> },
      cell: ({ row }) => <LanguageBadge language={row.original.language} />,
    },
    {
      id: "category",
      header: () => t("columns.category"),
      meta: { skeleton: <Skeleton className="h-5 w-20" /> },
      cell: ({ row }) => {
        const category = getCategory(row.original.categoryId)
        return category ? (
          <CategoryBadge name={category.name} color={category.color} />
        ) : null
      },
    },
    {
      id: "tags",
      header: () => t("columns.tags"),
      meta: { className: WIDE, skeleton: <Skeleton className="h-5 w-16" /> },
      cell: ({ row }) => (
        <TagList tags={row.original.tags} max={1} className="gap-1" />
      ),
    },
    {
      id: "createdBy",
      header: () => t("columns.createdBy"),
      meta: {
        className: MEDIUM,
        skeleton: (
          <span className="flex items-center gap-2.5">
            <Skeleton className="size-7 rounded-full" />
            <span className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-28" />
            </span>
          </span>
        ),
      },
      cell: ({ row: { original: snippet } }) => {
        const author = getAuthor(snippet.createdBy)
        return (
          <span className="flex min-w-0 items-center gap-2.5">
            {author ? (
              <UserAvatar user={author} size="sm" />
            ) : (
              <span
                aria-hidden="true"
                className="size-7 shrink-0 rounded-full bg-muted"
              />
            )}
            <span className="flex min-w-0 flex-col">
              <span className="max-w-40 truncate text-body-sm font-medium text-foreground">
                {author?.name ?? "—"}
              </span>
              <time
                dateTime={snippet.createdAt}
                className="text-caption whitespace-nowrap text-muted-foreground"
              >
                {dateHelper.formatDateTime(snippet.createdAt, lang)}
              </time>
            </span>
          </span>
        )
      },
    },
    {
      id: "updatedAt",
      meta: {
        ariaSort: sortedByUpdate
          ? sort === "oldest"
            ? "ascending"
            : "descending"
          : undefined,
        skeleton: <Skeleton className="h-4 w-20" />,
      },
      header: () => (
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
      ),
      cell: ({ row }) => (
        <time
          dateTime={row.original.updatedAt}
          className="text-body-sm whitespace-nowrap text-muted-foreground"
        >
          {dateHelper.formatRelative(row.original.updatedAt, lang)}
        </time>
      ),
    },
    {
      id: "actions",
      header: () => t("common:table.actions"),
      meta: {
        className: "text-end",
        skeleton: <Skeleton className="ms-auto h-8 w-16" />,
      },
      cell: ({ row: { original: snippet } }) => (
        <div className="flex justify-end gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("list.copyCodeOf", { name: snippet.name })}
            className="text-muted-foreground"
            onClick={() => actions.copyCode(snippet)}
          >
            <CopyIcon aria-hidden="true" />
          </Button>
          <SnippetActionsMenu snippet={snippet} actions={actions} />
        </div>
      ),
    },
  ]
}
