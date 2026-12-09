import dayjs from "dayjs"
import { CalendarIcon, GlobeIcon } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { Label } from "~/components/ui/label"
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { useSettingsMutations } from "~/hooks/apis/use-settings-api"
import { SettingsSection } from "~/routes/dashboard/settings/components/settings-section"
import { SUPPORTED_LANGUAGES } from "~/shared/constants/common.constant"
import {
  DATE_FORMAT_OPTIONS,
  TIME_ZONE_OPTIONS,
} from "~/shared/constants/mock-settings.constant"
import { ELanguage } from "~/shared/enums/common.enum"
import type {
  IRegionalSettings,
  TDateFormat,
} from "~/shared/models/settings.model"

interface ILanguageSectionProps {
  value: IRegionalSettings
}

const timeZoneLabel = (value: string) => {
  const zone = TIME_ZONE_OPTIONS.find((item) => item.value === value)
  return zone ? `(GMT${zone.offset}) ${zone.label}` : value
}

/** Interface language + regional formats; applied on Save. */
export function LanguageSection({ value }: ILanguageSectionProps) {
  const { t, i18n } = useTranslation("settings")
  const { updateRegional } = useSettingsMutations()
  const current = (i18n.resolvedLanguage ?? ELanguage.En) as ELanguage
  const [language, setLanguage] = useState<ELanguage>(current)
  const [regional, setRegional] = useState<IRegionalSettings>(value)

  // Re-sync the drafts when the saved values change (during render, no effect)
  const [prevValue, setPrevValue] = useState(value)
  if (prevValue !== value) {
    setPrevValue(value)
    setRegional(value)
  }
  const [prevCurrent, setPrevCurrent] = useState(current)
  if (prevCurrent !== current) {
    setPrevCurrent(current)
    setLanguage(current)
  }

  const formatSample = (format: TDateFormat) =>
    dayjs()
      .locale(language === ELanguage.Vi ? "vi" : "en")
      .format(format)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await updateRegional.mutateAsync(regional)
      if (language !== current) await i18n.changeLanguage(language)
      toast.success(
        i18n.t("saved", {
          ns: "settings",
          section: i18n.t("nav.language", { ns: "settings" }),
        })
      )
    } catch {
      toast.error(t("saveFailed"))
    }
  }

  const onCancel = () => {
    setLanguage(current)
    setRegional(value)
  }

  return (
    <SettingsSection
      id="language"
      title={t("language.title")}
      description={t("language.description")}
      onSubmit={onSubmit}
      onCancel={onCancel}
      saving={updateRegional.isPending}
    >
      <RadioGroup
        aria-label={t("language.interfaceLanguage")}
        value={language}
        onValueChange={(next) => setLanguage(next as ELanguage)}
        className="grid gap-3 sm:grid-cols-2"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <label
            key={lang.code}
            className="flex cursor-pointer items-start gap-2.5 rounded-[10px] border border-border p-3.5 transition-colors hover:bg-accent has-data-checked:border-ring has-data-checked:bg-primary-soft"
          >
            <RadioGroupItem
              value={lang.code}
              className="mt-0.5"
              aria-labelledby={`language-${lang.code}`}
            />
            <span>
              <span
                id={`language-${lang.code}`}
                className="text-sm leading-5 font-medium"
              >
                {lang.label}
              </span>
              <span className="block text-body-sm text-muted-foreground">
                {t(`language.${lang.code}`)} · {lang.locale}
              </span>
            </span>
          </label>
        ))}
      </RadioGroup>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="date-format" className="leading-5">
            {t("language.dateFormat")}
          </Label>
          <Select
            value={regional.dateFormat}
            onValueChange={(next) =>
              next && setRegional((state) => ({ ...state, dateFormat: next }))
            }
          >
            <SelectTrigger id="date-format" className="w-full">
              <CalendarIcon
                className="text-muted-foreground"
                aria-hidden="true"
              />
              <SelectValue>
                {(format: TDateFormat) => formatSample(format)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {DATE_FORMAT_OPTIONS.map((format) => (
                <SelectItem key={format} value={format}>
                  {formatSample(format)}
                  <span className="font-mono text-xs text-muted-foreground">
                    {format}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="time-zone" className="leading-5">
            {t("language.timeZone")}
          </Label>
          <Select
            value={regional.timeZone}
            onValueChange={(next) =>
              next && setRegional((state) => ({ ...state, timeZone: next }))
            }
          >
            <SelectTrigger id="time-zone" className="w-full">
              <GlobeIcon className="text-muted-foreground" aria-hidden="true" />
              <SelectValue>{(zone: string) => timeZoneLabel(zone)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {TIME_ZONE_OPTIONS.map((zone) => (
                <SelectItem key={zone.value} value={zone.value}>
                  {timeZoneLabel(zone.value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </SettingsSection>
  )
}
