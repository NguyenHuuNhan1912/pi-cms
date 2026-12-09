import { cn } from "~/lib/utils"
import {
  CircleCheckIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
  type LucideIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useRef, type FormEvent, type KeyboardEvent } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { Label } from "~/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Switch } from "~/components/ui/switch"
import {
  SettingsSection,
  SwitchRow,
} from "~/routes/dashboard/settings/components/settings-section"
import { CODE_FONT_SIZE_OPTIONS } from "~/shared/constants/mock-settings.constant"
import { ETheme } from "~/shared/enums/common.enum"
import { useUiStore, type TDensity } from "~/stores/ui.store"

const THEMES: { value: ETheme; icon: LucideIcon }[] = [
  { value: ETheme.Light, icon: SunIcon },
  { value: ETheme.Dark, icon: MoonIcon },
  { value: ETheme.System, icon: MonitorIcon },
]

const DENSITIES: TDensity[] = ["comfortable", "compact"]

/** Miniature app window; fixed colors because it previews a theme, not the current one. */
function ThemePreview({ theme }: { theme: ETheme }) {
  if (theme === ETheme.System) {
    return (
      <div className="relative flex h-[88px] overflow-hidden rounded-md border border-border">
        <div className="flex-1 bg-grey-100" />
        <div className="flex-1 bg-grey-900" />
        <div className="absolute inset-x-[18px] inset-y-3.5 flex items-center justify-center rounded-sm border border-grey-500 text-grey-500">
          <MonitorIcon className="size-5" />
        </div>
      </div>
    )
  }
  const dark = theme === ETheme.Dark
  const line = dark ? "bg-grey-700" : "bg-grey-300"
  return (
    <div
      className={cn(
        "flex h-[88px] overflow-hidden rounded-md border border-border",
        dark ? "bg-grey-900" : "bg-grey-100"
      )}
    >
      <div
        className={cn(
          "flex w-[34%] flex-col gap-[5px] border-e p-2",
          dark ? "border-grey-700 bg-grey-800" : "border-grey-300 bg-white"
        )}
      >
        <div className="size-3.5 rounded-xs bg-brand" />
        <div className="h-[5px] rounded-full bg-brand/40" />
        <div className={cn("h-[5px] rounded-full", line)} />
        <div className={cn("h-[5px] rounded-full", line)} />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2">
        <div className={cn("h-1.5 w-3/5 rounded-full", line)} />
        <div
          className={cn(
            "flex-1 rounded-xs border",
            dark ? "border-grey-700 bg-grey-800" : "border-grey-300 bg-white"
          )}
        />
      </div>
    </div>
  )
}

interface IAppearanceSnapshot {
  theme: string
  density: TDensity
  codeFontSize: number
  showLineNumbers: boolean
}

/**
 * Appearance is per device: every change previews instantly (next-themes +
 * ui store). Save keeps it, Cancel restores the last saved snapshot.
 */
export function AppearanceSection() {
  const { t } = useTranslation("settings")
  const { theme = ETheme.System, setTheme } = useTheme()
  const density = useUiStore((state) => state.density)
  const codeFontSize = useUiStore((state) => state.codeFontSize)
  const showLineNumbers = useUiStore((state) => state.showLineNumbers)
  const setAppearance = useUiStore((state) => state.setAppearance)
  const saved = useRef<IAppearanceSnapshot | null>(null)
  saved.current ??= { theme, density, codeFontSize, showLineNumbers }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    saved.current = { theme, density, codeFontSize, showLineNumbers }
    toast.success(t("saved", { section: t("nav.appearance") }))
  }

  const onCancel = () => {
    const snapshot = saved.current
    if (!snapshot) return
    setTheme(snapshot.theme)
    setAppearance({
      density: snapshot.density,
      codeFontSize: snapshot.codeFontSize,
      showLineNumbers: snapshot.showLineNumbers,
    })
  }

  // Arrow keys move between theme cards, like a native radio group.
  const onThemeKeyDown = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ]
    if (!step) return
    event.preventDefault()
    const next = THEMES[(index + step + THEMES.length) % THEMES.length]
    setTheme(next.value)
    document.getElementById(`theme-${next.value}`)?.focus()
  }

  return (
    <SettingsSection
      id="appearance"
      title={t("appearance.title")}
      description={t("appearance.description")}
      onSubmit={onSubmit}
      onCancel={onCancel}
    >
      <div
        role="radiogroup"
        aria-label={t("appearance.theme")}
        className="grid grid-cols-3 gap-2 sm:gap-4"
      >
        {THEMES.map(({ value, icon: Icon }, index) => {
          const checked = theme === value
          return (
            <button
              key={value}
              id={`theme-${value}`}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => setTheme(value)}
              onKeyDown={(event) => onThemeKeyDown(event, index)}
              className={cn(
                "flex flex-col gap-2.5 rounded-lg bg-card p-2.5 text-start text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                checked
                  ? "border-2 border-ring"
                  : "m-px border border-border hover:border-input"
              )}
            >
              <ThemePreview theme={value} />
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Icon className="size-4" aria-hidden="true" />
                {t(`appearance.${value}`)}
                {checked && (
                  <CircleCheckIcon
                    className="ms-auto size-4 text-primary-soft-foreground"
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>
          )
        })}
      </div>

      <div role="separator" className="h-px bg-border" />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <span id="density-label" className="text-sm leading-5 font-medium">
            {t("appearance.density")}
          </span>
          <div
            role="radiogroup"
            aria-labelledby="density-label"
            className="inline-flex h-8 w-fit items-center gap-0.5 rounded-md bg-muted p-1"
          >
            {DENSITIES.map((option) => {
              const checked = density === option
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => setAppearance({ density: option })}
                  className={cn(
                    "inline-flex h-6 items-center justify-center rounded-sm px-3 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    checked
                      ? "bg-card font-semibold text-foreground shadow-sm"
                      : "font-medium text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t(`appearance.${option}`)}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="code-font-size" className="leading-5">
            {t("appearance.codeFontSize")}
          </Label>
          <Select
            value={codeFontSize}
            onValueChange={(next) =>
              next && setAppearance({ codeFontSize: next })
            }
          >
            <SelectTrigger
              id="code-font-size"
              className="w-full font-mono text-[13px]"
            >
              <SelectValue>
                {(size: number) => t("appearance.codeFontSizeValue", { size })}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {CODE_FONT_SIZE_OPTIONS.map((size) => (
                <SelectItem
                  key={size}
                  value={size}
                  className="font-mono text-[13px]"
                >
                  {t("appearance.codeFontSizeValue", { size })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <SwitchRow
        id="show-line-numbers"
        label={t("appearance.lineNumbers")}
        hint={t("appearance.lineNumbersHint")}
        control={
          <Switch
            id="show-line-numbers"
            aria-labelledby="show-line-numbers-label"
            aria-describedby="show-line-numbers-hint"
            checked={showLineNumbers}
            onCheckedChange={(checked) =>
              setAppearance({ showLineNumbers: checked })
            }
          />
        }
      />
    </SettingsSection>
  )
}
