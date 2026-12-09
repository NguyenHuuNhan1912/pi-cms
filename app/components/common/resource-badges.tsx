import { cn } from "~/lib/utils"
import { XIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { Badge } from "~/components/ui/badge"
import { commonHelper } from "~/helpers/common.helper"
import {
  CODE_LANGUAGE_META,
  RESOURCE_STATUS_TONE,
} from "~/shared/constants/common.constant"
import type { ECodeLanguage, EResourceStatus } from "~/shared/enums/common.enum"

interface ILanguageBadgeProps {
  language: ECodeLanguage
  /** Abbreviation (TS, JS…) for dense lists; full name in detail views. */
  short?: boolean
  className?: string
}

/** Code language badge: JetBrains Mono on a tinted chip. */
export function LanguageBadge({
  language,
  short,
  className,
}: ILanguageBadgeProps) {
  const meta = CODE_LANGUAGE_META[language]
  return (
    <Badge
      color={meta.tone}
      className={cn("font-mono text-[11.5px] font-medium", className)}
    >
      {short ? meta.short : meta.label}
    </Badge>
  )
}

interface ICategoryBadgeProps {
  name: string
  color: string
  className?: string
}

/** Category: outlined chip with its color square. */
export function CategoryBadge({ name, color, className }: ICategoryBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-sm border border-border bg-card px-2 text-xs font-medium whitespace-nowrap text-foreground",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="size-2 rounded-[2px]"
        style={{ background: color }}
      />
      {name}
    </span>
  )
}

interface ITagChipProps {
  name: string
  onRemove?: () => void
  className?: string
}

/** Tag: muted chip prefixed with `#`, removable in inputs. */
export function TagChip({ name, onRemove, className }: ITagChipProps) {
  const { t } = useTranslation()
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1 rounded-sm bg-muted ps-2 text-xs font-medium whitespace-nowrap text-muted-foreground",
        onRemove ? "pe-1.5" : "pe-2",
        className
      )}
    >
      #{name}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${t("actions.remove")} ${name}`}
          className="inline-flex size-4 items-center justify-center rounded-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <XIcon className="size-3" aria-hidden="true" />
        </button>
      )}
    </span>
  )
}

interface ITagListProps {
  tags: string[]
  /** Show the first N tags and a `+N` counter for the rest. */
  max?: number
  className?: string
}

export function TagList({ tags, max, className }: ITagListProps) {
  const visible = max ? tags.slice(0, max) : tags
  const rest = tags.length - visible.length
  return (
    <span
      className={cn("inline-flex flex-wrap items-center gap-1.5", className)}
    >
      {visible.map((tag) => (
        <TagChip key={tag} name={tag} />
      ))}
      {rest > 0 && (
        <span className="text-xs font-medium text-muted-foreground">
          +{rest}
        </span>
      )}
    </span>
  )
}

interface IStatusBadgeProps {
  status: EResourceStatus
  className?: string
}

/** Status with a leading dot: Published, Draft, In review, Archived. */
export function StatusBadge({ status, className }: IStatusBadgeProps) {
  const { t } = useTranslation()
  const tone = RESOURCE_STATUS_TONE[status]
  return (
    <Badge color={tone} className={className}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {t(`enums.resourceStatus.${commonHelper.toEnumKey(status)}`)}
    </Badge>
  )
}
