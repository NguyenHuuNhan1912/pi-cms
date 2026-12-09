import {
  BoxIcon,
  CodeXmlIcon,
  FolderIcon,
  TrendingUpIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import { Badge } from "~/components/ui/badge"
import { Skeleton } from "~/components/ui/skeleton"
import { commonHelper } from "~/helpers/common.helper"
import {
  ToneIcon,
  type TIconTone,
} from "~/routes/dashboard/components/tone-icon"
import { PATHS } from "~/shared/constants/routes.constant"
import type {
  IDashboardStat,
  TDashboardStatKey,
} from "~/shared/models/dashboard.model"

const STAT_META: Record<
  TDashboardStatKey,
  { icon: LucideIcon; tone: TIconTone; to: string }
> = {
  snippets: { icon: CodeXmlIcon, tone: "green", to: PATHS.SNIPPETS },
  components: { icon: BoxIcon, tone: "info", to: PATHS.COMPONENTS },
  helpers: { icon: WrenchIcon, tone: "violet", to: PATHS.HELPERS },
  categories: { icon: FolderIcon, tone: "warning", to: PATHS.CATEGORIES },
}

interface IStatCardsProps {
  stats: IDashboardStat[] | undefined
  isLoading: boolean
}

export function StatCards({ stats, isLoading }: IStatCardsProps) {
  const { t, i18n } = useTranslation("dashboard")
  const locale = i18n.resolvedLanguage === "vi" ? "vi-VN" : "en-US"

  return (
    <ul
      aria-label={t("stats.label")}
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      {isLoading || !stats
        ? Array.from({ length: 4 }, (_, index) => (
            <li
              key={index}
              className="rounded-lg border border-border bg-card p-4 sm:p-5"
            >
              <Skeleton className="h-5 w-28" />
              <Skeleton className="mt-4 h-9 w-16" />
              <Skeleton className="mt-2 h-[22px] w-24" />
            </li>
          ))
        : stats.map((stat) => {
            const meta = STAT_META[stat.key]
            return (
              <li key={stat.key}>
                <Link
                  to={meta.to}
                  className="block h-full rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors hover:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm leading-5 font-medium text-muted-foreground">
                      {t(`stats.${stat.key}`)}
                    </span>
                    <ToneIcon icon={meta.icon} tone={meta.tone} />
                  </div>
                  <div className="mt-2 text-h1">
                    {commonHelper.formatNumber(stat.value, locale)}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge color="success">
                      <TrendingUpIcon aria-hidden="true" />+{stat.delta}
                    </Badge>
                    <span className="text-caption text-muted-foreground">
                      {t(`stats.${stat.period}`)}
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
    </ul>
  )
}
