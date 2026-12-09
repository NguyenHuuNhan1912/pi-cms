import { Fragment, useState, type FormEvent } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { Switch } from "~/components/ui/switch"
import { useSettingsMutations } from "~/hooks/apis/use-settings-api"
import {
  SettingsSection,
  SwitchRow,
} from "~/routes/dashboard/settings/components/settings-section"
import type {
  TNotificationKey,
  TNotificationSettings,
} from "~/shared/models/settings.model"

const KEYS: TNotificationKey[] = [
  "comments",
  "snippetUpdates",
  "reviewRequests",
  "weeklyDigest",
  "productUpdates",
]

// TODO(assumption): product updates are not configurable yet (disabled in the design).
const LOCKED: TNotificationKey[] = ["productUpdates"]

interface INotificationsSectionProps {
  value: TNotificationSettings
}

export function NotificationsSection({ value }: INotificationsSectionProps) {
  const { t } = useTranslation("settings")
  const { updateNotifications } = useSettingsMutations()
  const [draft, setDraft] = useState(value)

  // Re-sync the draft when the saved value changes (during render, no effect)
  const [prevValue, setPrevValue] = useState(value)
  if (prevValue !== value) {
    setPrevValue(value)
    setDraft(value)
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await updateNotifications.mutateAsync(draft)
      toast.success(t("saved", { section: t("nav.notifications") }))
    } catch {
      toast.error(t("saveFailed"))
    }
  }

  return (
    <SettingsSection
      id="notifications"
      title={t("notifications.title")}
      description={t("notifications.description")}
      onSubmit={onSubmit}
      onCancel={() => setDraft(value)}
      saving={updateNotifications.isPending}
    >
      <div className="flex flex-col gap-3.5">
        {KEYS.map((key, index) => {
          const id = `notify-${key}`
          const locked = LOCKED.includes(key)
          return (
            <Fragment key={key}>
              {index > 0 && <div role="separator" className="h-px bg-border" />}
              <SwitchRow
                id={id}
                label={t(`notifications.${key}`)}
                hint={t(`notifications.${key}Hint`)}
                disabled={locked}
                control={
                  <Switch
                    id={id}
                    aria-labelledby={`${id}-label`}
                    aria-describedby={`${id}-hint`}
                    checked={draft[key]}
                    disabled={locked}
                    onCheckedChange={(checked) =>
                      setDraft((state) => ({ ...state, [key]: checked }))
                    }
                  />
                }
              />
            </Fragment>
          )
        })}
      </div>
    </SettingsSection>
  )
}
