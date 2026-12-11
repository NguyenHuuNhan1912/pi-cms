import {
  EyeIcon,
  LinkIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"
import { toast } from "~/lib/toast"

import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { commonHelper } from "~/helpers/common.helper"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ITip } from "~/shared/models/tip.model"

interface ITipActionsMenuProps {
  tip: ITip
  /** Omitted for read-only users. */
  onEdit?: () => void
  onDelete?: () => void
}

/** Row menu: open, edit, copy link, delete. */
export function TipActionsMenu({
  tip,
  onEdit,
  onDelete,
}: ITipActionsMenuProps) {
  const { t } = useTranslation("tips")
  const navigate = useNavigate()

  const copyLink = async () => {
    const url = `${window.location.origin}${PATHS.TIP_DETAIL(tip.slug)}`
    if (await commonHelper.copyToClipboard(url))
      toast.success(t("toast.linkCopied"))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={t("actionsFor", { title: tip.title })}
            onClick={(event) => event.stopPropagation()}
          />
        }
      >
        <MoreHorizontalIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={() => navigate(PATHS.TIP_DETAIL(tip.slug))}>
          <EyeIcon aria-hidden="true" />
          {t("actions.view")}
        </DropdownMenuItem>
        {onEdit && (
          <DropdownMenuItem onClick={onEdit}>
            <PencilIcon aria-hidden="true" />
            {t("actions.edit")}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={copyLink}>
          <LinkIcon aria-hidden="true" />
          {t("actions.copyLink")}
        </DropdownMenuItem>
        {onDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              <Trash2Icon aria-hidden="true" />
              {t("actions.delete")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
