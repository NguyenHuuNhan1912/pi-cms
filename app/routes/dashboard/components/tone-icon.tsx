import { cn } from "~/lib/utils"
import {
  AnchorIcon,
  BoxIcon,
  BracesIcon,
  CodeXmlIcon,
  GlobeIcon,
  LightbulbIcon,
  SlidersHorizontalIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react"

import { EResourceType } from "~/shared/enums/common.enum"

export type TIconTone =
  "green" | "info" | "violet" | "warning" | "success" | "neutral"

const TONE_CLASS: Record<TIconTone, string> = {
  green: "bg-green-bg text-green-fg",
  info: "bg-info-bg text-info-fg",
  violet: "bg-violet-bg text-violet-fg",
  warning: "bg-warning-bg text-warning-fg",
  success: "bg-success-bg text-success-fg",
  neutral: "bg-neutral-bg text-neutral-fg",
}

const SIZE_CLASS = {
  sm: "size-8 [&>svg]:size-4",
  md: "size-9 [&>svg]:size-[18px]",
  lg: "size-10 [&>svg]:size-5",
} as const

interface IToneIconProps {
  icon: LucideIcon
  tone: TIconTone
  /** 32 / 36 / 40 px square. */
  size?: keyof typeof SIZE_CLASS
  className?: string
}

/** Rounded square with a tinted background, used by stat cards and lists. */
export function ToneIcon({
  icon: Icon,
  tone,
  size = "md",
  className,
}: IToneIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md",
        TONE_CLASS[tone],
        SIZE_CLASS[size],
        className
      )}
    >
      <Icon />
    </span>
  )
}

/** Icon and tint per resource type (matches the sidebar icons). */
export const RESOURCE_TYPE_ICON: Record<
  EResourceType,
  { icon: LucideIcon; tone: TIconTone }
> = {
  [EResourceType.Snippet]: { icon: CodeXmlIcon, tone: "green" },
  [EResourceType.Hook]: { icon: AnchorIcon, tone: "green" },
  [EResourceType.Component]: { icon: BoxIcon, tone: "info" },
  [EResourceType.Helper]: { icon: WrenchIcon, tone: "violet" },
  [EResourceType.ApiExample]: { icon: GlobeIcon, tone: "warning" },
  [EResourceType.Type]: { icon: BracesIcon, tone: "info" },
  [EResourceType.Configuration]: {
    icon: SlidersHorizontalIcon,
    tone: "neutral",
  },
  [EResourceType.Tip]: { icon: LightbulbIcon, tone: "success" },
}
