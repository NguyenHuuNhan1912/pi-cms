import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { toast } from "~/lib/toast"

import { UserAvatar } from "~/components/common/user-avatar"
import { Button } from "~/components/ui/button"
import { Skeleton } from "~/components/ui/skeleton"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { SectionCard } from "~/routes/dashboard/components/section-card"
import type { IDashboardActivity } from "~/shared/models/dashboard.model"

interface IRecentActivityProps {
  items: IDashboardActivity[] | undefined
  isLoading: boolean
}

/** Activity timeline: avatar + connector line, "<name> <verb> <target>". */
export function RecentActivity({ items, isLoading }: IRecentActivityProps) {
  const { t, i18n } = useTranslation("dashboard")
  const { getUser } = useLookups()
  const lang = i18n.resolvedLanguage ?? "en"
  const rows = items ?? []

  return (
    <SectionCard
      headingId="dashboard-activity"
      inset="lg"
      title={t("activity.title")}
      description={t("activity.description")}
      action={
        // TODO(assumption): no activity log page yet.
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toast.info(t("activity.logComingSoon"))}
        >
          {t("activity.viewLog")}
        </Button>
      }
    >
      <ol className="px-6 pt-4 pb-6">
        {isLoading
          ? Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="flex gap-3 py-2.5">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-10 flex-1" />
              </li>
            ))
          : rows.map((item, index) => {
              const user = getUser(item.userId)
              const isLast = index === rows.length - 1
              return (
                <li key={item.id} className="flex gap-3 py-2.5">
                  <div className="flex flex-col items-center gap-1">
                    {user && <UserAvatar user={user} size="md" />}
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="min-h-3.5 w-px flex-1 bg-border"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pb-1">
                    <p className="text-[13px] leading-5">
                      <b className="font-semibold">{user?.name}</b>{" "}
                      {t(`activity.${item.action}`)}{" "}
                      <Link
                        to={item.to}
                        className="font-mono text-[12.5px] font-semibold text-link hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {item.target}
                      </Link>
                    </p>
                    <p className="mt-0.5 text-caption text-muted-foreground">
                      {item.detail} ·{" "}
                      <time dateTime={item.createdAt}>
                        {dateHelper.formatRelative(item.createdAt, lang)}
                      </time>
                    </p>
                  </div>
                </li>
              )
            })}
      </ol>
    </SectionCard>
  )
}
