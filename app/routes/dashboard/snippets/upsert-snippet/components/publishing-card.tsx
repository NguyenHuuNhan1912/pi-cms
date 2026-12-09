import { TriangleAlertIcon } from "lucide-react"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { StatusBadge } from "~/components/common/resource-badges"
import { UserAvatar } from "~/components/common/user-avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "~/components/ui/select"
import { EResourceStatus } from "~/shared/enums/common.enum"
import type { IUser } from "~/shared/models/common.model"

import { SectionCard } from "../../components/section-card"

interface IPublishingCardProps {
  status: EResourceStatus
  onStatusChange: (status: EResourceStatus) => void
  lastSaved: ReactNode
  author?: IUser
  /** Validation summary: number of fields with errors and the hint. */
  issues: { count: number; hint: string }
}

function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-[22px] items-center justify-between gap-3">
      <span className="text-body-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

export function PublishingCard({
  status,
  onStatusChange,
  lastSaved,
  author,
  issues,
}: IPublishingCardProps) {
  const { t } = useTranslation("snippets")

  return (
    <SectionCard title={t("form.publishing")}>
      <div className="flex flex-col gap-3">
        <Row label={t("fields.status")}>
          <Select
            value={status}
            onValueChange={(value) => onStatusChange(value as EResourceStatus)}
          >
            <SelectTrigger
              size="sm"
              aria-label={t("fields.status")}
              className="h-7 gap-1 border-transparent bg-transparent ps-1 pe-1 hover:bg-accent data-[size=sm]:h-7"
            >
              <StatusBadge status={status} />
            </SelectTrigger>
            <SelectContent
              align="end"
              alignItemWithTrigger={false}
              className="min-w-40"
            >
              {Object.values(EResourceStatus).map((item) => (
                <SelectItem key={item} value={item}>
                  <StatusBadge status={item} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Row>
        <Row label={t("form.lastSaved")}>
          <span className="text-body-sm">{lastSaved}</span>
        </Row>
        {author && (
          <Row label={t("fields.author")}>
            <span className="inline-flex items-center gap-1.5 text-body-sm">
              <UserAvatar
                user={author}
                size="xs"
                className="size-5 text-[10px]"
              />
              {author.name}
            </span>
          </Row>
        )}
        {issues.count > 0 && (
          <div
            role="status"
            className="flex gap-3 rounded-[10px] bg-warning-bg px-4 py-3.5"
          >
            <TriangleAlertIcon
              className="mt-0.5 size-4 shrink-0 text-warning-fg"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm leading-5 font-semibold text-warning-fg">
                {t("form.issues", { count: issues.count })}
              </p>
              <p className="mt-0.5 text-body-sm text-foreground">
                {issues.hint}
              </p>
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  )
}
