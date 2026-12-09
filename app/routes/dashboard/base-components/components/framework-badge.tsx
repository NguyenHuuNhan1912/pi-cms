import { cn } from "~/lib/utils"

import { Badge } from "~/components/ui/badge"
import { EFramework } from "~/shared/enums/common.enum"

export const FRAMEWORK_META: Record<
  EFramework,
  { label: string; tone: "info" | "error" | "success" }
> = {
  [EFramework.React]: { label: "React", tone: "info" },
  [EFramework.Angular]: { label: "Angular", tone: "error" },
  [EFramework.Vue]: { label: "Vue", tone: "success" },
}

export const FRAMEWORKS = [
  EFramework.React,
  EFramework.Angular,
  EFramework.Vue,
] as const

interface IFrameworkBadgeProps {
  framework: EFramework
  className?: string
}

/** Framework chip in JetBrains Mono: React info, Angular error, Vue success. */
export function FrameworkBadge({ framework, className }: IFrameworkBadgeProps) {
  const meta = FRAMEWORK_META[framework]
  return (
    <Badge
      color={meta.tone}
      className={cn("font-mono text-[11.5px] font-medium", className)}
    >
      {meta.label}
    </Badge>
  )
}
