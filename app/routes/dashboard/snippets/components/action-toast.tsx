import { cn } from "~/lib/utils"
import { CircleCheckIcon, InfoIcon, XIcon } from "lucide-react"
import type { ReactNode } from "react"
import { toast } from "sonner"

import { Button } from "~/components/ui/button"
import i18n from "~/lib/i18n"

interface IActionToastOptions {
  title: ReactNode
  description?: ReactNode
  tone?: "success" | "info"
  /** e.g. "Undo"; the toast closes after the click. */
  action?: { label: ReactNode; onClick: () => void }
  duration?: number
}

/**
 * Toast from the design: 360 px popover card, status icon, title,
 * muted description, ghost action and a dismiss button.
 */
export function showActionToast({
  title,
  description,
  tone = "success",
  action,
  duration = 6000,
}: IActionToastOptions) {
  const Icon = tone === "success" ? CircleCheckIcon : InfoIcon
  return toast.custom(
    (id) => (
      <div
        role="status"
        className="flex w-[min(360px,calc(100vw-32px))] items-start gap-3 rounded-lg border border-border bg-popover py-3.5 ps-4 pe-3.5 text-popover-foreground shadow-lg"
      >
        <span
          className={cn(
            "flex pt-px",
            tone === "success" ? "text-success-solid" : "text-info-solid"
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-5 font-semibold">{title}</p>
          {description && (
            <p className="mt-0.5 truncate text-body-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              action.onClick()
              toast.dismiss(id)
            }}
          >
            {action.label}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={i18n.t("actions.close")}
          className="text-muted-foreground"
          onClick={() => toast.dismiss(id)}
        >
          <XIcon aria-hidden="true" />
        </Button>
      </div>
    ),
    { duration }
  )
}
