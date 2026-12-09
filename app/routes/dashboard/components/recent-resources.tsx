import { cn } from "~/lib/utils"
import { ArrowRightIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import { LanguageBadge } from "~/components/common/resource-badges"
import { UserAvatar } from "~/components/common/user-avatar"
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
import { EResourceType } from "~/shared/enums/common.enum"
import type { IRecentResource } from "~/shared/models/dashboard.model"

interface IRecentResourcesProps {
  items: IRecentResource[] | undefined
  isLoading: boolean
}

const thClass =
  "px-4 py-2.5 text-start text-caption font-semibold whitespace-nowrap text-muted-foreground"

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
        {/* ≥ 640 px: table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[620px] border-collapse text-sm leading-5">
            <thead>
              <tr className="border-b border-border bg-muted">
                <th scope="col" className={thClass}>
                  {t("recent.resource")}
                </th>
                <th scope="col" className={thClass}>
                  {t("recent.language")}
                </th>
                <th scope="col" className={thClass}>
                  {t("recent.author")}
                </th>
                <th scope="col" className={thClass}>
                  {t("recent.added")}
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 6 }, (_, index) => (
                    <tr
                      key={index}
                      className="border-b border-border last:border-0"
                    >
                      <td className="px-4 py-3.5" colSpan={4}>
                        <Skeleton className="h-8 w-full" />
                      </td>
                    </tr>
                  ))
                : rows.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-border transition-colors last:border-0 hover:bg-muted/50"
                    >
                      <td className="max-w-[320px] px-4 py-3.5 align-middle">
                        {renderName(item)}
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <LanguageBadge language={item.language} />
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        {renderAuthor(item.authorId)}
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <time
                          dateTime={item.createdAt}
                          className="text-body-sm whitespace-nowrap text-muted-foreground"
                        >
                          {dateHelper.formatRelative(item.createdAt, lang)}
                        </time>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {/* < 640 px: stacked cards */}
        <ul className="border-t border-border sm:hidden">
          {isLoading
            ? Array.from({ length: 4 }, (_, index) => (
                <li
                  key={index}
                  className="border-b border-border px-4 py-3.5 last:border-0"
                >
                  <Skeleton className="h-12 w-full" />
                </li>
              ))
            : rows.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2.5 border-b border-border px-4 py-3.5 last:border-0"
                >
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
                </li>
              ))}
        </ul>
      </div>
    </SectionCard>
  )
}
