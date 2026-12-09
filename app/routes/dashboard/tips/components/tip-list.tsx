import { ClockIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"

import {
  CategoryBadge,
  StatusBadge,
  TagList,
} from "~/components/common/resource-badges"
import { UserAvatar } from "~/components/common/user-avatar"
import { Skeleton } from "~/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { useTipCategories } from "~/hooks/apis/use-tip-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ITip } from "~/shared/models/tip.model"

import { TipActionsMenu } from "./tip-actions-menu"

interface ITipListProps {
  tips: ITip[]
  loading?: boolean
  onEdit: (tip: ITip) => void
  onDelete: (tip: ITip) => void
}

// Plain size utilities: `cn` would drop custom `text-caption` next to a color
const HEAD =
  "h-auto px-3 py-2.5 text-xs leading-4 font-semibold text-muted-foreground"

function useTipMeta() {
  const { i18n } = useTranslation()
  const lang = i18n.resolvedLanguage ?? "en"
  const { getUser } = useLookups()
  const { getCategory } = useTipCategories()
  const thisYear = new Date().getFullYear()
  return {
    getUser,
    getCategory,
    formatUpdated: (value: string) =>
      dateHelper.formatDate(
        value,
        lang,
        new Date(value).getFullYear() === thisYear
      ),
  }
}

function ReadingTime({ minutes }: { minutes: number }) {
  const { t } = useTranslation("tips")
  return (
    <span className="inline-flex items-center gap-1.5 text-body-sm whitespace-nowrap text-muted-foreground">
      <ClockIcon className="size-3.5" aria-hidden="true" />
      {t("minutes", { count: minutes })}
    </span>
  )
}

/** Desktop table (≥ 640 px) and stacked cards on phones. */
export function TipList({ tips, loading, onEdit, onDelete }: ITipListProps) {
  const { t } = useTranslation("tips")
  const navigate = useNavigate()
  const { getUser, getCategory, formatUpdated } = useTipMeta()

  if (loading) {
    return (
      <div className="flex flex-col gap-3 p-4">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="hidden sm:block">
        <Table className="min-w-[1040px] text-sm">
          <TableHeader>
            <TableRow className="border-border bg-muted hover:bg-muted">
              <TableHead className={HEAD}>{t("table.article")}</TableHead>
              <TableHead className={HEAD}>{t("table.category")}</TableHead>
              <TableHead className={HEAD}>{t("table.tags")}</TableHead>
              <TableHead className={HEAD}>{t("table.readingTime")}</TableHead>
              <TableHead className={HEAD}>{t("table.author")}</TableHead>
              <TableHead className={HEAD}>{t("table.updated")}</TableHead>
              <TableHead className={HEAD}>{t("table.status")}</TableHead>
              <TableHead className={HEAD}>
                <span className="sr-only">{t("table.actions")}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tips.map((tip) => {
              const category = getCategory(tip.categoryId)
              const author = getUser(tip.authorId)
              const href = PATHS.TIP_DETAIL(tip.slug)
              return (
                <TableRow
                  key={tip.id}
                  className="cursor-pointer border-border hover:bg-muted/50"
                  onClick={(event) => {
                    // Let the inner link and menu handle their own clicks
                    if (
                      (event.target as HTMLElement).closest(
                        "a,button,[role=menu]"
                      )
                    )
                      return
                    navigate(href)
                  }}
                >
                  <TableCell className="px-3 py-3.5">
                    <div className="max-w-[300px] min-w-0">
                      <Link
                        to={href}
                        className="block truncate font-semibold text-foreground hover:underline"
                      >
                        {tip.title}
                      </Link>
                      <span className="block truncate text-body-sm text-muted-foreground">
                        {tip.summary}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 py-3.5">
                    {category && (
                      <CategoryBadge
                        name={category.name}
                        color={category.color}
                      />
                    )}
                  </TableCell>
                  <TableCell className="px-3 py-3.5">
                    <TagList
                      tags={tip.tags}
                      max={1}
                      className="flex-nowrap gap-1"
                    />
                  </TableCell>
                  <TableCell className="px-3 py-3.5">
                    <ReadingTime minutes={tip.readingMinutes} />
                  </TableCell>
                  <TableCell className="px-3 py-3.5">
                    {author && (
                      <span className="flex items-center gap-2">
                        <UserAvatar user={author} size="xs" />
                        <span className="text-body-sm">{author.name}</span>
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="px-3 py-3.5 text-[13px] leading-5 text-muted-foreground">
                    {formatUpdated(tip.updatedAt)}
                  </TableCell>
                  <TableCell className="px-3 py-3.5">
                    <StatusBadge status={tip.status} />
                  </TableCell>
                  <TableCell className="px-3 py-3.5 text-end">
                    <TipActionsMenu
                      tip={tip}
                      onEdit={() => onEdit(tip)}
                      onDelete={() => onDelete(tip)}
                    />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-border sm:hidden">
        {tips.map((tip) => {
          const category = getCategory(tip.categoryId)
          const author = getUser(tip.authorId)
          return (
            <li key={tip.id} className="flex flex-col gap-2.5 px-4 py-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Link
                    to={PATHS.TIP_DETAIL(tip.slug)}
                    className="block font-semibold text-foreground"
                  >
                    {tip.title}
                  </Link>
                  <p className="mt-0.5 text-body-sm text-muted-foreground">
                    {tip.summary}
                  </p>
                </div>
                <TipActionsMenu
                  tip={tip}
                  onEdit={() => onEdit(tip)}
                  onDelete={() => onDelete(tip)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge status={tip.status} />
                {category && (
                  <CategoryBadge name={category.name} color={category.color} />
                )}
                <TagList tags={tip.tags} max={2} className="gap-1" />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-muted-foreground">
                {author && (
                  <span className="flex items-center gap-2 text-foreground">
                    <UserAvatar user={author} size="xs" />
                    {author.name}
                  </span>
                )}
                <ReadingTime minutes={tip.readingMinutes} />
                <span>{formatUpdated(tip.updatedAt)}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
