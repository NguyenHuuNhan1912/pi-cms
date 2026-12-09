import { ArrowRightIcon, LightbulbIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import { Badge } from "~/components/ui/badge"
import { Skeleton } from "~/components/ui/skeleton"
import { useFeaturedTip } from "~/hooks/apis/use-tip-api"
import { PATHS } from "~/shared/constants/routes.constant"

/** "Featured this week" banner linking to the article. */
export function FeaturedTipCard() {
  const { t } = useTranslation("tips")
  const { data: tip, isLoading } = useFeaturedTip()

  if (isLoading) return <Skeleton className="h-[110px] rounded-lg" />
  if (!tip) return null

  return (
    <Link
      to={PATHS.TIP_DETAIL(tip.slug)}
      className="group flex flex-wrap items-center gap-5 rounded-lg border border-border bg-card p-5 text-foreground transition-shadow outline-none hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-green-bg text-green-fg">
        <LightbulbIcon className="size-[22px]" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-[1_1_420px]">
        <div className="mb-1 flex items-center gap-2">
          <Badge color="primary">{t("featured.badge")}</Badge>
          <span className="text-body-sm text-muted-foreground">
            {t("minRead", { count: tip.readingMinutes })}
          </span>
        </div>
        <p className="text-h4">{tip.title}</p>
        <p className="text-body-sm text-muted-foreground">
          {t("featured.stats", {
            readers: tip.readers,
            votes: tip.helpfulYes,
          })}
        </p>
      </div>
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-link">
        {t("featured.read")}
        <ArrowRightIcon
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  )
}
