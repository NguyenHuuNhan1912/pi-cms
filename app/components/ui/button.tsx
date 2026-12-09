import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "~/lib/utils"
import { Loader2Icon } from "lucide-react"

/**
 * PI-CMS button: 8 px radius, 14/20 medium label.
 * Focus = 2 px --ring outline with 2 px offset. Disabled = 48% opacity.
 */
const buttonVariantsBase = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-48 aria-busy:cursor-progress aria-busy:opacity-80 aria-invalid:border-error-border [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
        outline:
          "border-border bg-card text-foreground shadow-sm hover:bg-accent aria-expanded:bg-accent",
        ghost:
          "bg-transparent text-foreground hover:bg-accent aria-expanded:bg-accent",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive-hover",
        "destructive-ghost":
          "bg-transparent text-destructive-text hover:bg-destructive-soft",
        link: "h-auto! border-0 bg-transparent px-0! text-link underline underline-offset-4 hover:decoration-2",
      },
      size: {
        default: "h-9 px-4 text-sm leading-5",
        xs: "h-7 gap-1.5 px-2 text-xs leading-5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 px-3 text-[13px] leading-5",
        lg: "h-11 px-5 text-[15px] leading-5",
        icon: "size-9",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** cva output merged with `cn`, so variant classes override the base when used directly (e.g. on <Link>). */
const buttonVariants = (props?: Parameters<typeof buttonVariantsBase>[0]) =>
  cn(buttonVariantsBase(props))

interface IButtonProps
  extends ButtonPrimitive.Props, VariantProps<typeof buttonVariantsBase> {
  /** Swaps the leading icon for a spinner and marks the button busy. */
  loading?: boolean
}

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: IButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
export type { IButtonProps }
