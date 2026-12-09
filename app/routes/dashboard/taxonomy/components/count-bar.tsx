import { cn } from "~/lib/utils"
import { useTranslation } from "react-i18next"

interface ICountBarProps {
  value: number
  max: number
  className?: string
}

/** Resource count with a bar relative to the largest item. */
export function CountBar({ value, max, className }: ICountBarProps) {
  const { t } = useTranslation("taxonomy")
  const percent = Math.round((value / Math.max(1, max)) * 100)
  return (
    <div className={cn("flex min-w-[140px] items-center gap-2.5", className)}>
      <span className="w-6 text-body-sm">{value}</span>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("resourceCount", { count: value })}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
