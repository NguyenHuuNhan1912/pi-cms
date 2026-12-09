import type { FormEventHandler, ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "~/components/ui/button"

export type TSettingsSectionId =
  "general" | "appearance" | "language" | "profile" | "notifications"

interface ISettingsSectionProps {
  id: TSettingsSectionId
  title: string
  description: string
  onSubmit: FormEventHandler<HTMLFormElement>
  onCancel: () => void
  saving?: boolean
  children: ReactNode
}

/** Settings card: header, form body and a muted Cancel / Save footer. */
export function SettingsSection({
  id,
  title,
  description,
  onSubmit,
  onCancel,
  saving,
  children,
}: ISettingsSectionProps) {
  const { t } = useTranslation("settings")
  const headingId = `${id}-heading`
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="min-w-0 scroll-mt-20 rounded-lg border border-border bg-card text-card-foreground"
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="px-4 pt-5 sm:px-6">
          <h2 id={headingId} className="text-h4">
            {title}
          </h2>
          <p className="mt-1 text-body-sm text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="flex flex-col gap-5 px-4 pt-4 pb-6 sm:px-6">
          {children}
        </div>
        <div className="flex justify-end gap-2 rounded-b-lg border-t border-border bg-muted px-4 py-3.5 sm:px-6">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            {t("actions.cancel")}
          </Button>
          <Button type="submit" size="sm" loading={saving}>
            {t("actions.saveChanges")}
          </Button>
        </div>
      </form>
    </section>
  )
}

interface ISwitchRowProps {
  id: string
  label: string
  hint: string
  control: ReactNode
  disabled?: boolean
}

/** Label + hint on the left, a switch on the right. */
export function SwitchRow({
  id,
  label,
  hint,
  control,
  disabled,
}: ISwitchRowProps) {
  return (
    <div
      className={
        disabled
          ? "flex cursor-not-allowed items-center justify-between gap-4 opacity-48"
          : "flex items-center justify-between gap-4"
      }
    >
      <span>
        <label
          id={`${id}-label`}
          htmlFor={id}
          className="text-sm leading-5 font-medium"
        >
          {label}
        </label>
        <span
          id={`${id}-hint`}
          className="block text-body-sm text-muted-foreground"
        >
          {hint}
        </span>
      </span>
      {control}
    </div>
  )
}
