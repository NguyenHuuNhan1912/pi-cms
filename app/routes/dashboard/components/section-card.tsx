import { cn } from "~/lib/utils"
import type { ReactNode } from "react"

interface ISectionCardProps {
  title: ReactNode
  description?: ReactNode
  /** Right side of the header (button, link, menu). */
  action?: ReactNode
  /** `id` of the heading, for `aria-labelledby`. */
  headingId?: string
  /** Horizontal header padding: 20 px (default) or 24 px. */
  inset?: "md" | "lg"
  className?: string
  children: ReactNode
}

/** Card with an H2 header (16/24 semibold + 13 px muted description). */
export function SectionCard({
  title,
  description,
  action,
  headingId,
  inset = "md",
  className,
  children,
}: ISectionCardProps) {
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "min-w-0 rounded-lg border border-border bg-card text-card-foreground",
        className
      )}
    >
      <div
        className={cn(
          "flex items-start justify-between gap-4 pt-5",
          inset === "lg" ? "px-6" : "px-5"
        )}
      >
        <div className="min-w-0">
          <h2 id={headingId} className="text-h4 text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-body-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
