import {
  ArchiveIcon,
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  SparklesIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from "lucide-react"
import type { ReactNode } from "react"
import { toast as sonner } from "sonner"

import i18n from "~/lib/i18n"
import { cn } from "~/lib/utils"

/** Every toast closes by itself after 3 s (no close button). */
export const TOAST_DURATION = 3000

export type TToastTone =
  "success" | "info" | "warning" | "error" | "neutral" | "brand"

export interface IToastOptions {
  description?: ReactNode
  /** Underlined text action, e.g. "View" / "Undo"; a "Dismiss" link sits next to it. */
  action?: { label: ReactNode; onClick: () => void }
  duration?: number
  /** Reuse an id to replace a toast instead of stacking another. */
  id?: string | number
}

const TONES: Record<
  TToastTone,
  { icon: LucideIcon; tile: string; bar: string }
> = {
  success: {
    icon: CircleCheckIcon,
    tile: "bg-success-bg text-success-fg",
    bar: "bg-success-solid",
  },
  info: {
    icon: InfoIcon,
    tile: "bg-info-bg text-info-fg",
    bar: "bg-info-solid",
  },
  warning: {
    icon: TriangleAlertIcon,
    tile: "bg-warning-bg text-warning-fg",
    bar: "bg-warning-solid",
  },
  error: {
    icon: CircleXIcon,
    tile: "bg-error-bg text-error-fg",
    bar: "bg-error-solid",
  },
  neutral: {
    icon: ArchiveIcon,
    tile: "bg-neutral-bg text-neutral-fg",
    bar: "bg-muted-foreground",
  },
  brand: {
    icon: SparklesIcon,
    tile: "bg-green-bg text-green-fg",
    bar: "bg-brand",
  },
}

interface IAppToastProps extends IToastOptions {
  toastId: string | number
  tone: TToastTone
  title: ReactNode
  duration: number
}

/**
 * Design system "Default" toast: card surface, icon in a tinted tile,
 * title + description, text actions and an auto-dismiss timer bar.
 */
function AppToast({
  toastId,
  tone,
  title,
  description,
  action,
  duration,
}: IAppToastProps) {
  const { icon: Icon, tile, bar } = TONES[tone]

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="relative flex w-[min(360px,calc(100vw-32px))] items-start gap-3 overflow-hidden rounded-xl border border-border bg-popover px-3.5 pt-3.5 pb-4 text-popover-foreground shadow-lg"
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg",
          tile
        )}
      >
        <Icon aria-hidden="true" className="size-[18px]" />
      </span>

      <div className="min-w-0 flex-1 pt-px">
        <p className="text-sm leading-5 font-semibold">{title}</p>
        {description && (
          <p className="mt-0.5 text-body-sm text-muted-foreground">
            {description}
          </p>
        )}
        {action && (
          <div className="mt-2 flex items-center gap-3 text-body-sm">
            <button
              type="button"
              onClick={() => {
                action.onClick()
                sonner.dismiss(toastId)
              }}
              className="font-semibold text-foreground underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              {action.label}
            </button>
            <button
              type="button"
              onClick={() => sonner.dismiss(toastId)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              {i18n.t("actions.dismiss")}
            </button>
          </div>
        )}
      </div>

      {/* Timer bar: shrinks over `duration`, pauses while the stack is hovered (as sonner does) */}
      <span
        aria-hidden="true"
        style={{ animationDuration: `${duration}ms` }}
        className={cn(
          "absolute start-0 bottom-0 h-[3px] w-full animate-toast-timer ltr:origin-left rtl:origin-right",
          "[[data-sonner-toaster]:hover_&]:[animation-play-state:paused]",
          bar
        )}
      />
    </div>
  )
}

const show =
  (tone: TToastTone) =>
  (title: ReactNode, options: IToastOptions = {}) => {
    const duration = options.duration ?? TOAST_DURATION
    return sonner.custom(
      (toastId) => (
        <AppToast
          {...options}
          toastId={toastId}
          tone={tone}
          title={title}
          duration={duration}
        />
      ),
      { id: options.id, duration }
    )
  }

/**
 * App toasts: same call shape as sonner (`toast.success("Saved")`), rendered
 * with the design system card. Import from here, not from "sonner".
 */
export const toast = {
  success: show("success"),
  info: show("info"),
  warning: show("warning"),
  error: show("error"),
  /** Gray, e.g. "Moved to Archive". */
  neutral: show("neutral"),
  /** Brand green with a sparkle, e.g. "PI-CMS 1.1 is here". */
  brand: show("brand"),
  dismiss: sonner.dismiss,
}
