import { cn } from "~/lib/utils"
import { useTranslation } from "react-i18next"

import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group"
import { commonHelper } from "~/helpers/common.helper"
import { VISIBILITY_OPTIONS } from "~/shared/constants/common.constant"
import type { EVisibility } from "~/shared/enums/common.enum"

interface IVisibilityOptionsProps {
  value: EVisibility
  onChange: (value: EVisibility) => void
  labelId: string
}

/** Radio cards: Public / Team / Private with a one-line hint each. */
export function VisibilityOptions({
  value,
  onChange,
  labelId,
}: IVisibilityOptionsProps) {
  const { t } = useTranslation("snippets")

  return (
    <RadioGroup
      aria-labelledby={labelId}
      value={value}
      onValueChange={(next) => onChange(next as EVisibility)}
      className="gap-2"
    >
      {VISIBILITY_OPTIONS.map((option) => {
        const key = commonHelper.toEnumKey(option)
        const checked = option === value
        return (
          <label
            key={option}
            className={cn(
              "flex cursor-pointer items-start gap-2.5 rounded-[10px] border p-3 transition-colors",
              checked
                ? "border-ring bg-primary-soft"
                : "border-border hover:bg-accent/60"
            )}
          >
            <RadioGroupItem
              value={option}
              className="mt-0.5 bg-card data-checked:bg-card dark:data-checked:bg-card [&_[data-slot=radio-group-indicator]>span]:bg-primary"
            />
            <span>
              <span className="text-sm leading-5 font-medium">
                {t(`common:enums.visibility.${key}`)}
              </span>
              <span className="block text-body-sm text-muted-foreground">
                {t(`common:enums.visibilityHint.${key}`)}
              </span>
            </span>
          </label>
        )
      })}
    </RadioGroup>
  )
}
