import { cn } from "~/lib/utils"
import { useTranslation } from "react-i18next"

import { Checkbox } from "~/components/ui/checkbox"
import { Label } from "~/components/ui/label"
import { Separator } from "~/components/ui/separator"
import { CODE_LANGUAGE_META } from "~/shared/constants/common.constant"
import { HELPER_LANGUAGES } from "~/shared/constants/mock-helper.constant"
import type { ECodeLanguage } from "~/shared/enums/common.enum"
import type {
  IHelperCategory,
  IHelperCounts,
} from "~/shared/models/helper.model"

/** Brand green for the "All helpers" square, like the design. */
const ALL_COLOR = "#00A76F"

interface IHelperFiltersProps {
  categories: IHelperCategory[]
  counts?: IHelperCounts
  categoryId: string | null
  onCategoryChange: (id: string | null) => void
  languages: ECodeLanguage[]
  onLanguagesChange: (languages: ECodeLanguage[]) => void
  className?: string
}

/** Left column: category list with counts and language checkboxes. */
export function HelperFilters({
  categories,
  counts,
  categoryId,
  onCategoryChange,
  languages,
  onLanguagesChange,
  className,
}: IHelperFiltersProps) {
  const { t } = useTranslation("helpers")
  const items = [
    { id: null, name: t("allHelpers"), color: ALL_COLOR, count: counts?.all },
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      color: category.color,
      count: counts?.byCategory[category.id],
    })),
  ]

  const toggleLanguage = (language: ECodeLanguage, checked: boolean) =>
    onLanguagesChange(
      checked
        ? HELPER_LANGUAGES.filter(
            (item) => item === language || languages.includes(item)
          )
        : languages.filter((item) => item !== language)
    )

  return (
    <section
      aria-label={t("filtersLabel")}
      className={cn(
        "min-w-0 rounded-lg border border-border bg-card p-3",
        className
      )}
    >
      <div className="flex flex-col gap-3">
        <h2 className="px-2.5 text-overline text-muted-foreground uppercase">
          {t("categories")}
        </h2>
        <div className="grid grid-cols-2 gap-0.5 sm:grid-cols-4 lg:flex lg:flex-col">
          {items.map((item) => {
            const active = item.id === categoryId
            return (
              <button
                key={item.id ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => onCategoryChange(item.id)}
                className={cn(
                  "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-start text-sm font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  active
                    ? "bg-primary-soft font-semibold text-primary-soft-foreground"
                    : "text-foreground hover:bg-accent"
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-[2px]"
                  style={{ background: item.color }}
                />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {item.count ?? "–"}
                </span>
              </button>
            )
          })}
        </div>
        <Separator />
        <h2 className="px-2.5 text-overline text-muted-foreground uppercase">
          {t("language")}
        </h2>
        <div className="flex flex-wrap gap-x-6 gap-y-2.5 px-2.5 pb-1 lg:flex-col">
          {HELPER_LANGUAGES.map((language) => (
            <Label
              key={language}
              className="flex cursor-pointer items-center gap-2.5 text-sm font-medium"
            >
              <Checkbox
                checked={languages.includes(language)}
                onCheckedChange={(checked) => toggleLanguage(language, checked)}
              />
              {CODE_LANGUAGE_META[language].label}
            </Label>
          ))}
        </div>
      </div>
    </section>
  )
}
