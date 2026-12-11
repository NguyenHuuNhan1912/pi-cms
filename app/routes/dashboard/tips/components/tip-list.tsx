import { ClockIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { ColumnDef } from "@tanstack/react-table"
import { Link, useNavigate } from "react-router"

import {
  CategoryBadge,
  StatusBadge,
  TagList,
} from "~/components/common/resource-badges"
import { UserAvatar } from "~/components/common/user-avatar"
import { TableCustom } from "~/components/customs/table-custom"
import { Skeleton } from "~/components/ui/skeleton"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { useTipCategories } from "~/hooks/apis/use-tip-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { TTableFeatures } from "~/shared/constants/table.constant"
import type { ITip } from "~/shared/models/tip.model"

import { TipActionsMenu } from "./tip-actions-menu"

interface ITipListProps {
  tips: ITip[]
  loading?: boolean
  /** Omitted for read-only users. */
  onEdit?: (tip: ITip) => void
  onDelete?: (tip: ITip) => void
}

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

  const columns: ColumnDef<TTableFeatures, ITip>[] = [
    {
      id: "article",
      header: () => t("table.article"),
      meta: { skeleton: <Skeleton className="h-9 w-64" /> },
      cell: ({ row: { original: tip } }) => (
        <div className="max-w-[300px] min-w-0">
          <Link
            to={PATHS.TIP_DETAIL(tip.slug)}
            className="block truncate font-semibold text-foreground hover:underline"
          >
            {tip.title}
          </Link>
          <span className="block truncate text-body-sm text-muted-foreground">
            {tip.summary}
          </span>
        </div>
      ),
    },
    {
      id: "category",
      header: () => t("table.category"),
      cell: ({ row }) => {
        const category = getCategory(row.original.categoryId)
        return category ? (
          <CategoryBadge name={category.name} color={category.color} />
        ) : null
      },
    },
    {
      id: "tags",
      header: () => t("table.tags"),
      cell: ({ row }) => (
        <TagList
          tags={row.original.tags}
          max={1}
          className="flex-nowrap gap-1"
        />
      ),
    },
    {
      id: "readingTime",
      header: () => t("table.readingTime"),
      cell: ({ row }) => <ReadingTime minutes={row.original.readingMinutes} />,
    },
    {
      id: "author",
      header: () => t("table.author"),
      cell: ({ row }) => {
        const author = getUser(row.original.authorId)
        return author ? (
          <span className="flex items-center gap-2">
            <UserAvatar user={author} size="xs" />
            <span className="text-body-sm">{author.name}</span>
          </span>
        ) : null
      },
    },
    {
      id: "updated",
      header: () => t("table.updated"),
      meta: { cellClassName: "text-[13px] leading-5 text-muted-foreground" },
      cell: ({ row }) => formatUpdated(row.original.updatedAt),
    },
    {
      id: "status",
      header: () => t("table.status"),
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">{t("table.actions")}</span>,
      meta: { className: "text-end" },
      cell: ({ row: { original: tip } }) => (
        <TipActionsMenu
          tip={tip}
          onEdit={onEdit && (() => onEdit(tip))}
          onDelete={onDelete && (() => onDelete(tip))}
        />
      ),
    },
  ]

  return (
    <TableCustom
      columns={columns}
      data={tips}
      getRowId={(tip) => tip.id}
      loading={loading}
      skeletonRows={5}
      tableClassName="min-w-[1040px]"
      onRowClick={(tip) => navigate(PATHS.TIP_DETAIL(tip.slug))}
      aria-label={t("listLabel")}
      mobileClassName="divide-y divide-border"
      renderMobileItem={(tip) => {
        const category = getCategory(tip.categoryId)
        const author = getUser(tip.authorId)
        return (
          <div className="flex flex-col gap-2.5 py-0.5">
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
                onEdit={onEdit && (() => onEdit(tip))}
                onDelete={onDelete && (() => onDelete(tip))}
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
          </div>
        )
      }}
    />
  )
}
