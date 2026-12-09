import { cn } from "~/lib/utils"
import type { ComponentProps, ReactNode } from "react"

interface ISectionCardProps extends Omit<ComponentProps<"section">, "title"> {
  title?: ReactNode
  description?: ReactNode
  /** Right side of the header, e.g. a "See all" link. */
  action?: ReactNode
  /** `md` = 24 px sides (forms), `sm` = 20 px (detail side cards). */
  inset?: "sm" | "md"
  bodyClassName?: string
}

/** Card with an H2 header (16/24 semibold) and optional description. */
export function SectionCard({
  title,
  description,
  action,
  inset = "sm",
  className,
  bodyClassName,
  children,
  ...props
}: ISectionCardProps) {
  const px = inset === "md" ? "px-4 sm:px-6" : "px-4 sm:px-5"
  return (
    <section
      className={cn(
        "min-w-0 rounded-lg border border-border bg-card text-card-foreground",
        className
      )}
      {...props}
    >
      {(title || action) && (
        <div className={cn("flex items-start justify-between gap-4 pt-5", px)}>
          <div className="min-w-0">
            {title && <h2 className="text-h4">{title}</h2>}
            {description && (
              <p className="mt-1 text-body-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      <div
        className={cn(
          title || action ? "pt-4" : "pt-5",
          inset === "md" ? "pb-6" : "pb-5",
          px,
          bodyClassName
        )}
      >
        {children}
      </div>
    </section>
  )
}
