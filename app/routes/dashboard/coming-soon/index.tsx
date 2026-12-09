import { ConstructionIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link, useLocation } from "react-router"

import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { buttonVariants } from "~/components/ui/button"
import { Card } from "~/components/ui/card"
import { getBreadcrumb } from "~/helpers/layout.helper"
import { PATHS } from "~/shared/constants/routes.constant"

/** Placeholder for sections not in the design yet (hooks, types, users…). */
export default function ComingSoonPage() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const pageKey = getBreadcrumb(pathname)?.pageKey ?? "nav.dashboard"
  const name = t(pageKey)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={name} />
      <Card>
        <EmptyState
          icon={ConstructionIcon}
          title={t("comingSoon.title", { name })}
          description={t("comingSoon.description")}
          action={
            <Link
              to={PATHS.SNIPPETS}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("comingSoon.goToSnippets")}
            </Link>
          }
        />
      </Card>
    </div>
  )
}
