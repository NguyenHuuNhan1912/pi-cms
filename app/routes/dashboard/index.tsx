import { PlusIcon, UploadIcon } from "lucide-react"
import { useRef, type ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { toast } from "~/lib/toast"

import { PageHeader } from "~/components/common/page-header"
import { Button, buttonVariants } from "~/components/ui/button"
import { useDashboardOverview } from "~/hooks/apis/use-dashboard-api"
import { usePermission } from "~/hooks/use-permission"
import { MostUsedSnippets } from "~/routes/dashboard/components/most-used-snippets"
import { QuickActions } from "~/routes/dashboard/components/quick-actions"
import { RecentActivity } from "~/routes/dashboard/components/recent-activity"
import { RecentResources } from "~/routes/dashboard/components/recent-resources"
import { StatCards } from "~/routes/dashboard/components/stat-cards"
import { PATHS } from "~/shared/constants/routes.constant"

export default function DashboardPage() {
  const { t } = useTranslation("dashboard")
  const { data, isLoading } = useDashboardOverview()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { canManage } = usePermission()

  // TODO(assumption): import is accepted client-side only until an import endpoint exists.
  const onImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) toast.success(t("importQueued", { name: file.name }))
    event.target.value = ""
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description", { count: data?.weeklyChanges ?? 0 })}
        actions={
          canManage && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={onImport}
              />
              <Button
                variant="outline"
                title={t("importHint")}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon aria-hidden="true" />
                {t("actions.import")}
              </Button>
              <Link to={PATHS.SNIPPET_CREATE} className={buttonVariants()}>
                <PlusIcon aria-hidden="true" />
                {t("newResource")}
              </Link>
            </>
          )
        }
      />

      <StatCards stats={data?.stats} isLoading={isLoading} />

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 shrink grow-[999] basis-[560px] flex-col gap-6">
          <RecentResources
            items={data?.recentResources}
            isLoading={isLoading}
          />
        </div>
        {/* Every quick action creates something: admins only */}
        {canManage && (
          <div className="flex min-w-0 shrink grow basis-[340px] flex-col gap-6">
            <QuickActions />
          </div>
        )}
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] items-start gap-6">
        <MostUsedSnippets />
        <RecentActivity items={data?.activities} isLoading={isLoading} />
      </div>
    </div>
  )
}
