import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "~/lib/utils"

/**
 * PI-CMS badge: radius 6, 22 px tall, 12/16 semibold.
 * `appearance` = soft (tint + darker text) | solid | outline.
 * `color` = primary | secondary | info | success | warning | error | neutral.
 */
const badgeVariantsBase = cva(
  "group/badge inline-flex h-[22px] w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-sm border border-transparent px-2 text-xs leading-4 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      appearance: {
        soft: "",
        solid: "",
        outline: "border-current bg-transparent",
      },
      color: {
        primary: "",
        secondary: "",
        info: "",
        success: "",
        warning: "",
        error: "",
        neutral: "",
      },
    },
    compoundVariants: [
      {
        appearance: "soft",
        color: "primary",
        className: "bg-green-bg text-green-fg",
      },
      {
        appearance: "soft",
        color: "secondary",
        className: "bg-violet-bg text-violet-fg",
      },
      {
        appearance: "soft",
        color: "info",
        className: "bg-info-bg text-info-fg",
      },
      {
        appearance: "soft",
        color: "success",
        className: "bg-success-bg text-success-fg",
      },
      {
        appearance: "soft",
        color: "warning",
        className: "bg-warning-bg text-warning-fg",
      },
      {
        appearance: "soft",
        color: "error",
        className: "bg-error-bg text-error-fg",
      },
      {
        appearance: "soft",
        color: "neutral",
        className: "bg-neutral-bg text-neutral-fg",
      },

      {
        appearance: "solid",
        color: "primary",
        className: "bg-brand text-white",
      },
      {
        appearance: "solid",
        color: "secondary",
        className: "bg-violet-solid text-white",
      },
      {
        appearance: "solid",
        color: "info",
        className: "bg-info-solid text-grey-900",
      },
      {
        appearance: "solid",
        color: "success",
        className: "bg-success-solid text-grey-900",
      },
      {
        appearance: "solid",
        color: "warning",
        className: "bg-warning-solid text-grey-900",
      },
      {
        appearance: "solid",
        color: "error",
        className: "bg-error-solid text-white",
      },
      {
        appearance: "solid",
        color: "neutral",
        className: "bg-grey-700 text-white",
      },

      { appearance: "outline", color: "primary", className: "text-green-fg" },
      {
        appearance: "outline",
        color: "secondary",
        className: "text-violet-fg",
      },
      { appearance: "outline", color: "info", className: "text-info-fg" },
      { appearance: "outline", color: "success", className: "text-success-fg" },
      { appearance: "outline", color: "warning", className: "text-warning-fg" },
      { appearance: "outline", color: "error", className: "text-error-fg" },
      { appearance: "outline", color: "neutral", className: "text-neutral-fg" },
    ],
    defaultVariants: {
      appearance: "soft",
      color: "neutral",
    },
  }
)

/** cva output merged with `cn`, so variant classes override the base when used directly (e.g. on <Link>). */
const badgeVariants = (props?: Parameters<typeof badgeVariantsBase>[0]) =>
  cn(badgeVariantsBase(props))

type TBadgeProps = Omit<useRender.ComponentProps<"span">, "color"> &
  VariantProps<typeof badgeVariantsBase>

function Badge({
  className,
  appearance,
  color,
  render,
  ...props
}: TBadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ appearance, color }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      appearance,
      color,
    },
  })
}

export { Badge, badgeVariants }
export type { TBadgeProps }
