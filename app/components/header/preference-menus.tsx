import { cn } from "~/lib/utils"
import {
  CheckIcon,
  LanguagesIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useTranslation } from "react-i18next"

import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { SUPPORTED_LANGUAGES } from "~/shared/constants/common.constant"
import { ETheme } from "~/shared/enums/common.enum"

const triggerClass = "text-muted-foreground"

const Check = ({ on }: { on: boolean }) => (
  <CheckIcon
    aria-hidden="true"
    className={cn(
      "ms-auto size-4 text-primary-soft-foreground",
      !on && "invisible"
    )}
  />
)

export function LanguageMenu() {
  const { t, i18n } = useTranslation()
  const current =
    SUPPORTED_LANGUAGES.find((lang) => i18n.resolvedLanguage === lang.code) ??
    SUPPORTED_LANGUAGES[1]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className={cn("h-9 gap-1.5 px-2.5", triggerClass)}
            aria-label={t("header.language")}
          />
        }
      >
        <LanguagesIcon className="size-[18px]" aria-hidden="true" />
        <span className="font-mono text-xs font-semibold">{current.short}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[196px]">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            role="menuitemradio"
            aria-checked={lang.code === current.code}
            onClick={() => void i18n.changeLanguage(lang.code)}
          >
            <span className="w-7 font-mono text-[11px] font-semibold text-muted-foreground">
              {lang.short}
            </span>
            {lang.label}
            <Check on={lang.code === current.code} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const THEME_OPTIONS = [
  { value: ETheme.Light, icon: SunIcon },
  { value: ETheme.Dark, icon: MoonIcon },
  { value: ETheme.System, icon: MonitorIcon },
] as const

export function ThemeMenu() {
  const { t } = useTranslation()
  const { theme = ETheme.System, setTheme } = useTheme()
  const Active =
    THEME_OPTIONS.find((option) => option.value === theme)?.icon ?? MonitorIcon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={triggerClass}
            aria-label={t("header.theme")}
          />
        }
      >
        <Active className="size-[18px]" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[180px]">
        {THEME_OPTIONS.map(({ value, icon: Icon }) => (
          <DropdownMenuItem
            key={value}
            role="menuitemradio"
            aria-checked={theme === value}
            onClick={() => setTheme(value)}
          >
            <Icon aria-hidden="true" />
            {t(`header.${value}`)}
            <Check on={theme === value} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
