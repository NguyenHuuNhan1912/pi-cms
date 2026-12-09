import { EllipsisIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"

import { LanguageBadge } from "~/components/common/resource-badges"
import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { Skeleton } from "~/components/ui/skeleton"
import { commonHelper } from "~/helpers/common.helper"
import { useSnippetList } from "~/hooks/apis/use-snippet-api"
import { SectionCard } from "~/routes/dashboard/components/section-card"
import { PATHS } from "~/shared/constants/routes.constant"

const TOP_COUNT = 5

/** Top snippets by copies, with a bar relative to the most copied one. */
export function MostUsedSnippets() {
  const { t, i18n } = useTranslation("dashboard")
  const navigate = useNavigate()
  const locale = i18n.resolvedLanguage === "vi" ? "vi-VN" : "en-US"
  // TODO(assumption): the API ranks by copies in the last 30 days; the mock uses all-time copies.
  const { dataList, isLoading } = useSnippetList({
    sortBy: "copies",
    sortDirection: "desc",
    size: TOP_COUNT,
  })
  const max = Math.max(1, ...dataList.map((item) => item.copies))

  return (
    <SectionCard
      headingId="dashboard-most-used"
      inset="lg"
      title={t("mostUsed.title")}
      description={t("mostUsed.description")}
      action={
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label={t("mostUsed.moreOptions")}
              />
            }
          >
            <EllipsisIcon aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => navigate(PATHS.SNIPPETS)}>
              {t("mostUsed.viewAll")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    >
      <ol className="px-6 pt-4 pb-6">
        {isLoading
          ? Array.from({ length: TOP_COUNT }, (_, index) => (
              <li
                key={index}
                className="border-b border-border py-2.5 last:border-0"
              >
                <Skeleton className="h-[38px] w-full" />
              </li>
            ))
          : dataList.map((snippet, index) => {
              const percent = Math.round((snippet.copies / max) * 100)
              return (
                <li
                  key={snippet.id}
                  className="flex items-center gap-3.5 border-b border-border py-2.5 last:border-0"
                >
                  <span
                    aria-hidden="true"
                    className="w-5 font-mono text-xs font-semibold text-muted-foreground"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Link
                        to={PATHS.SNIPPET_DETAIL(snippet.id)}
                        className="truncate font-mono text-[13.5px] font-semibold text-foreground hover:text-link hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {snippet.name}
                      </Link>
                      <LanguageBadge language={snippet.language} short />
                      <span className="ms-auto text-body-sm font-semibold">
                        {commonHelper.formatNumber(snippet.copies, locale)}
                      </span>
                      <span className="text-caption text-muted-foreground">
                        {t("mostUsed.copies")}
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={t("mostUsed.copiesOf", {
                        count: snippet.copies,
                      })}
                      className="h-1.5 overflow-hidden rounded-full bg-muted"
                    >
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </li>
              )
            })}
        {!isLoading && dataList.length === 0 && (
          <li className="py-6 text-center text-body-sm text-muted-foreground">
            {t("mostUsed.empty")}
          </li>
        )}
      </ol>
    </SectionCard>
  )
}
