import { cn } from "~/lib/utils"
import { ArrowLeftIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

interface IPageHeaderProps {
  title: ReactNode
  description?: ReactNode
  /** Primary action on the right; secondary actions before it. */
  actions?: ReactNode
  /** Small link above the title, e.g. "Back to snippets". */
  back?: { to: string; label: string }
  /** Content between the title and the description (badges, meta). */
  children?: ReactNode
  className?: string
}

/** Page header pattern: H1 30/38 bold, description 14 px muted, actions right. */
export function PageHeader({
  title,
  description,
  actions,
  back,
  children,
  className,
}: IPageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        {back && (
          <Link
            to={back.to}
            className="inline-flex w-fit items-center gap-1.5 text-body-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <h1 className="text-h1 text-foreground">{title}</h1>
        {children}
        {description && (
          <p className="max-w-3xl text-body text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  )
}
