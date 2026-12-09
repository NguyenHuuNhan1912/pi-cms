import {
  BellIcon,
  CheckCheckIcon,
  ClockIcon,
  MailIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { useState } from "react"
import { Trans, useTranslation } from "react-i18next"

import { UserAvatar } from "~/components/common/user-avatar"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover"
import { MOCK_USERS } from "~/shared/constants/mock-common.constant"
import {
  MOCK_NOTIFICATIONS,
  type INotification,
} from "~/shared/constants/mock-notification.constant"

function TimeAgo({ minutes }: { minutes: number }) {
  const { t } = useTranslation()
  const label =
    minutes < 0
      ? t("time.yesterday")
      : minutes < 60
        ? t("time.minutesAgo", { count: minutes })
        : t("time.hoursAgo", { count: Math.round(minutes / 60) })
  return (
    <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
      <ClockIcon className="size-3" aria-hidden="true" />
      {label}
    </span>
  )
}

function NotificationRow({ item }: { item: INotification }) {
  const { t } = useTranslation()
  const actor = MOCK_USERS.find((user) => user.id === item.actorId)

  const leading =
    item.kind === "approved" ? (
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-success-bg text-success-fg">
        <ShieldCheckIcon className="size-[18px]" aria-hidden="true" />
      </span>
    ) : item.kind === "digest" ? (
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-info-bg text-info-fg">
        <MailIcon className="size-[18px]" aria-hidden="true" />
      </span>
    ) : actor ? (
      <UserAvatar user={actor} size="lg" />
    ) : null

  const values = { name: actor?.name, target: item.target }
  const title =
    item.kind === "comment" ? (
      <Trans
        i18nKey="notifications.commented"
        values={values}
        components={{ b: <b /> }}
      />
    ) : item.kind === "approved" ? (
      <Trans
        i18nKey="notifications.approved"
        values={values}
        components={{ b: <b /> }}
      />
    ) : item.kind === "collection" ? (
      <Trans
        i18nKey="notifications.addedToCollection"
        values={values}
        components={{ b: <b /> }}
      />
    ) : (
      t("notifications.weeklyDigest")
    )

  const subtitle =
    item.kind === "comment"
      ? item.quote
      : item.kind === "approved"
        ? t("notifications.reviewedBy", { name: actor?.name })
        : item.kind === "collection"
          ? t("notifications.collectionResources", { ...item.params })
          : t("notifications.weeklyDigestSummary", { ...item.params })

  return (
    <button
      type="button"
      className={
        "flex w-full items-start gap-3 px-4 py-3 text-start hover:bg-accent " +
        (item.unread && item.kind === "comment" ? "bg-primary-soft" : "")
      }
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-body-sm">{title}</span>
        <span className="block text-xs leading-[18px] text-muted-foreground">
          {subtitle}
        </span>
        <TimeAgo minutes={item.minutesAgo} />
      </span>
      {item.unread && (
        <span
          aria-label={t("header.unread")}
          className="mt-1.5 size-2 shrink-0 rounded-full bg-brand"
        />
      )}
    </button>
  )
}

export function NotificationsMenu() {
  const { t } = useTranslation()
  const [items, setItems] = useState(MOCK_NOTIFICATIONS)
  const unread = items.filter((item) => item.unread).length

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("header.notificationsUnread", { count: unread })}
            className="relative text-muted-foreground"
          />
        }
      >
        <BellIcon className="size-5" aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 h-4 min-w-4 rounded-full bg-error-solid px-1 text-center text-[10px] leading-4 font-bold text-grey-900 ring-2 ring-header"
          >
            {unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[380px] gap-0 overflow-hidden p-0"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
          <div className="flex items-center gap-2">
            <span className="text-h4">{t("header.notifications")}</span>
            {unread > 0 && (
              <Badge color="primary">
                {t("header.newCount", { count: unread })}
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="xs"
            onClick={() =>
              setItems((list) =>
                list.map((item) => ({ ...item, unread: false }))
              )
            }
          >
            <CheckCheckIcon aria-hidden="true" />
            {t("header.markAllRead")}
          </Button>
        </div>
        <div className="max-h-[420px] overflow-y-auto">
          {items.map((item) => (
            <NotificationRow key={item.id} item={item} />
          ))}
        </div>
        <div className="border-t border-border p-2">
          <Button variant="ghost" size="sm" className="w-full">
            {t("header.viewAllNotifications")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
