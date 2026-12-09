import { FileQuestionIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import { EmptyState } from "~/components/common/empty-state"
import { buttonVariants } from "~/components/ui/button"
import { Card } from "~/components/ui/card"
import { PATHS } from "~/shared/constants/routes.constant"

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <Card>
      <EmptyState
        icon={FileQuestionIcon}
        title={t("notFound.title")}
        description={t("notFound.description")}
        action={
          <Link to={PATHS.DASHBOARD} className={buttonVariants()}>
            {t("notFound.backHome")}
          </Link>
        }
      />
    </Card>
  )
}
