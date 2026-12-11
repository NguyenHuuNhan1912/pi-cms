import type { ColumnDef } from "@tanstack/react-table"
import { cn } from "~/lib/utils"
import { ArrowRightIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import { LanguageBadge } from "~/components/common/resource-badges"
import { UserAvatar } from "~/components/common/user-avatar"
import { TableCustom } from "~/components/customs/table-custom"
import { buttonVariants } from "~/components/ui/button"
import { Skeleton } from "~/components/ui/skeleton"
import { commonHelper } from "~/helpers/common.helper"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { SectionCard } from "~/routes/dashboard/components/section-card"
import {
  RESOURCE_TYPE_ICON,
  ToneIcon,
} from "~/routes/dashboard/components/tone-icon"
import { PATHS } from "~/shared/constants/routes.constant"
import type { TTableFeatures } from "~/shared/constants/table.constant"
import { EResourceType } from "~/shared/enums/common.enum"
import type { IRecentResource } from "~/shared/models/dashboard.model"

interface IRecentResourcesProps {
  items: IRecentResource[] | undefined
  isLoading: boolean
}

export function RecentResources({ items, isLoading }: IRecentResourcesProps) {
  const { t, i18n } = useTranslation("dashboard")
  const { getUser } = useLookups()
  const lang = i18n.resolvedLanguage ?? "en"
  const rows = items ?? []

  const renderName = (item: IRecentResource) => {
    const meta = RESOURCE_TYPE_ICON[item.type]
    return (
      <div className="flex min-w-0 items-center gap-3">
        <ToneIcon icon={meta.icon} tone={meta.tone} size="sm" />
        <div className="min-w-0">
          <Link
            to={item.to}
            className={cn(
              "block truncate font-semibold text-foreground hover:text-link hover:underline focus-visible:outline-2 focus-visible:outline-ring",
              item.type !== EResourceType.Tip && "font-mono text-[13.5px]"
            )}
          >
            {item.name}
          </Link>
          <div className="text-caption text-muted-foreground">
            {t(`enums.resourceType.${commonHelper.toEnumKey(item.type)}`)}
          </div>
        </div>
      </div>
    )
  }

  const renderAuthor = (authorId: string) => {
    const author = getUser(authorId)
    if (!author) return null
    return (
      <div className="flex items-center gap-2 whitespace-nowrap">
        <UserAvatar user={author} size="xs" />
        <span className="text-[13px] leading-5">{author.name}</span>
      </div>
    )
  }

  const columns: ColumnDef<TTableFeatures, IRecentResource>[] = [
    {
      id: "resource",
      header: () => t("recent.resource"),
      meta: {
        className: "max-w-[320px]",
        cellClassName: "py-3.5",
        skeleton: <Skeleton className="h-8 w-56" />,
      },
      cell: ({ row }) => renderName(row.original),
    },
    {
      id: "language",
      header: () => t("recent.language"),
      meta: { cellClassName: "py-3.5" },
      cell: ({ row }) => <LanguageBadge language={row.original.language} />,
    },
    {
      id: "author",
      header: () => t("recent.author"),
      meta: { cellClassName: "py-3.5" },
      cell: ({ row }) => renderAuthor(row.original.authorId),
    },
    {
      id: "added",
      header: () => t("recent.added"),
      meta: { cellClassName: "py-3.5" },
      cell: ({ row }) => (
        <time
          dateTime={row.original.createdAt}
          className="text-body-sm whitespace-nowrap text-muted-foreground"
        >
          {dateHelper.formatRelative(row.original.createdAt, lang)}
        </time>
      ),
    },
  ]

  return (
    <SectionCard
      headingId="dashboard-recent"
      title={t("recent.title")}
      description={t("recent.description")}
      action={
        <Link
          to={PATHS.SNIPPETS}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          {t("actions.viewAll")}
          <ArrowRightIcon aria-hidden="true" />
        </Link>
      }
    >
      <div className="pt-4">
        <TableCustom
          columns={columns}
          data={rows}
          getRowId={(item) => item.id}
          loading={isLoading}
          size="sm"
          tableClassName="min-w-[620px]"
          aria-label={t("recent.title")}
          mobileClassName="border-t border-border"
          renderMobileItem={(item) => (
            <div className="flex flex-col gap-2.5">
              {renderName(item)}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 ps-11">
                <LanguageBadge language={item.language} />
                {renderAuthor(item.authorId)}
                <time
                  dateTime={item.createdAt}
                  className="text-body-sm text-muted-foreground"
                >
                  {dateHelper.formatRelative(item.createdAt, lang)}
                </time>
              </div>
            </div>
          )}
        />
      </div>
    </SectionCard>
  )
}
