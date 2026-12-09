import { cn } from "~/lib/utils"
import { CheckIcon } from "lucide-react"
import { useId } from "react"

import { commonHelper } from "~/helpers/common.helper"
import { TAXONOMY_COLORS } from "~/services/taxonomy.service"

interface IColorPickerProps {
  label: string
  value: string
  onChange: (color: string) => void
}

/** Native radio group rendered as color swatches. */
export function ColorPicker({ label, value, onChange }: IColorPickerProps) {
  const name = useId()
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm leading-5 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {TAXONOMY_COLORS.map((color) => {
          const checked = value.toUpperCase() === color
          return (
            <label key={color} className="relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={color}
                checked={checked}
                onChange={() => onChange(color)}
                className="peer sr-only"
                aria-label={color}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-8 items-center justify-center rounded-md ring-offset-2 ring-offset-popover transition-shadow peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                  checked && "ring-2 ring-foreground/70"
                )}
                style={{
                  background: color,
                  color: commonHelper.getAvatarTextColor(color),
                }}
              >
                {checked && <CheckIcon className="size-4" />}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
