import { PaletteIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { CODE_THEMES, type TCodeTheme } from "~/lib/shiki"
import { useUiStore } from "~/stores/ui.store"

const ITEMS = CODE_THEMES.map((theme) => ({
  value: theme.id,
  label: theme.label,
}))

interface ICodeThemeSelectProps {
  /** Controlled (e.g. a snippet's own theme); else the user's setting. */
  value?: TCodeTheme
  onChange?: (value: TCodeTheme) => void
}

/**
 * Compact code theme picker for a code header (dark surface). Uncontrolled,
 * it changes the user's setting for every code surface.
 */
export function CodeThemeSelect({ value, onChange }: ICodeThemeSelectProps) {
  const { t } = useTranslation()
  const preferredTheme = useUiStore((state) => state.codeTheme)
  const setPreferredTheme = useUiStore((state) => state.setCodeTheme)
  const codeTheme = value ?? preferredTheme
  const setCodeTheme = onChange ?? setPreferredTheme

  return (
    <Select
      items={ITEMS}
      value={codeTheme}
      onValueChange={(value) => value && setCodeTheme(value as TCodeTheme)}
    >
      <SelectTrigger
        size="sm"
        aria-label={t("codeTheme.label")}
        title={t("codeTheme.label")}
        className="h-7 max-w-40 gap-1.5 border-grey-500/24 bg-transparent px-2 text-xs text-grey-400 shadow-none hover:bg-grey-500/16 hover:text-grey-100"
      >
        <PaletteIcon className="size-3.5" aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      {/* Scroll past 300px, or sooner when there is less room on screen */}
      <SelectContent className="max-h-[min(500px,var(--available-height))] min-w-48">
        {ITEMS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
