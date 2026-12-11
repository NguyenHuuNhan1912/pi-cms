import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import {
  CategoryBadge,
  LanguageBadge,
  TagChip,
} from "~/components/common/resource-badges"
import { Skeleton } from "~/components/ui/skeleton"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ISnippet } from "~/shared/models/snippet.model"

import {
  handleSnippetShortcut,
  SnippetActionsMenu,
} from "./snippet-actions-menu"
import { isRowClick } from "~/components/customs/table-custom"
import { FavoriteToggle } from "./favorite-toggle"
import type { ISnippetActions } from "./use-snippet-actions"

interface ISnippetCardListProps {
  items: ISnippet[]
  loading?: boolean
  actions: ISnippetActions
}

/** < 640 px: the table becomes stacked cards (Responsive artboard). */
export function SnippetCardList({
  items,
  loading,
  actions,
}: ISnippetCardListProps) {
  const { t, i18n } = useTranslation("snippets")
  const { getCategory } = useLookups()
  const lang = i18n.resolvedLanguage ?? "en"

  if (loading) {
    return (
      <ul className="flex flex-col gap-3">
        {Array.from({ length: 3 }, (_, index) => (
          <li
            key={index}
            className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3.5"
          >
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-5 w-48" />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((snippet) => {
        const category = getCategory(snippet.categoryId)
        return (
          <li
            key={snippet.id}
            tabIndex={0}
            onClick={(event) => isRowClick(event) && actions.view(snippet)}
            onKeyDown={(event) =>
              handleSnippetShortcut(event, snippet, actions)
            }
            className="group/row flex cursor-pointer flex-col gap-2 rounded-lg border border-border bg-card p-3.5 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring-soft"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5">
                <Link
                  to={PATHS.SNIPPET_DETAIL(snippet.id)}
                  className="truncate font-mono text-sm font-semibold text-foreground"
                >
                  {snippet.name}
                </Link>
                {snippet.isFavorite && (
                  <FavoriteToggle
                    snippet={snippet}
                    onToggle={() => actions.toggleFavorite(snippet)}
                    readOnly={!actions.canManage}
                  />
                )}
              </span>
              <SnippetActionsMenu snippet={snippet} actions={actions} />
            </div>
            <p className="line-clamp-2 text-body-sm text-muted-foreground">
              {snippet.description}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <LanguageBadge language={snippet.language} />
              {category && (
                <CategoryBadge name={category.name} color={category.color} />
              )}
              {snippet.tags[0] && <TagChip name={snippet.tags[0]} />}
            </div>
            <span className="text-caption text-muted-foreground">
              {t("list.updated", {
                time: dateHelper.formatRelative(snippet.updatedAt, lang),
              })}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
