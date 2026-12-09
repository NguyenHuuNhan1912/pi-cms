import {
  ArrowLeftIcon,
  EyeIcon,
  LockKeyholeIcon,
  MailIcon,
  MessageCircleIcon,
  PencilIcon,
  type LucideIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link, useSearchParams } from "react-router"

import { UserAvatar } from "~/components/common/user-avatar"
import { Badge } from "~/components/ui/badge"
import { buttonVariants } from "~/components/ui/button"
import { Card, CardContent } from "~/components/ui/card"
import { authHelper } from "~/helpers/auth.helper"
import { commonHelper } from "~/helpers/common.helper"
import { cn } from "~/lib/utils"
import {
  MOCK_CURRENT_USER,
  MOCK_USERS,
} from "~/shared/constants/mock-common.constant"
import { PATHS } from "~/shared/constants/routes.constant"
import { EUserRole } from "~/shared/enums/common.enum"

const ROLE_META: Record<
  EUserRole,
  { icon: LucideIcon; color: "primary" | "info" | "neutral" }
> = {
  [EUserRole.Admin]: { icon: LockKeyholeIcon, color: "primary" },
  [EUserRole.Editor]: { icon: PencilIcon, color: "info" },
  [EUserRole.Viewer]: { icon: EyeIcon, color: "neutral" },
}

function RoleBadge({ role }: { role: EUserRole }) {
  const { t } = useTranslation()
  const { icon: Icon, color } = ROLE_META[role]
  return (
    <Badge color={color}>
      <Icon aria-hidden="true" className="size-3" />
      {t(`enums.userRole.${commonHelper.toEnumKey(role)}`)}
    </Badge>
  )
}

const mailto = (emails: string[], subject?: string, body?: string) => {
  const params = new URLSearchParams()
  if (subject) params.set("subject", subject)
  if (body) params.set("body", body)
  const query = params.toString().replace(/\+/g, "%20")
  return `mailto:${emails.join(",")}${query ? `?${query}` : ""}`
}

/**
 * 403 inside the app shell. Open it with `authHelper.redirectForbidden`
 * (`?from=/dashboard/users&role=ADMIN&permission=users:read`).
 */
export default function ForbiddenPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const { from, requiredRole, permission } =
    authHelper.getForbiddenParams(searchParams)

  // TODO(assumption): current user and admins come from the API once it exists.
  const currentUser = MOCK_CURRENT_USER
  const admins = MOCK_USERS.filter(
    (user) => user.role === EUserRole.Admin && user.id !== currentUser.id
  )

  const roleName = (role: EUserRole) =>
    t(`enums.userRole.${commonHelper.toEnumKey(role)}`)
  const requestHref = mailto(
    admins.map((admin) => admin.email),
    t("forbidden.requestSubject"),
    t("forbidden.requestBody", {
      role: roleName(requiredRole),
      path: from || PATHS.DASHBOARD,
    })
  )

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 pt-6 pb-10 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-[18px] bg-warning-bg text-warning-fg">
        <LockKeyholeIcon aria-hidden="true" className="size-[30px]" />
      </span>

      <div
        aria-hidden="true"
        className="flex items-center gap-1 font-mono text-[88px] leading-none font-semibold tracking-[-0.04em] sm:text-[120px]"
      >
        <span className="font-normal text-input">{"{"}</span>
        <span>4</span>
        <span className="text-brand">0</span>
        <span>3</span>
        <span className="font-normal text-input">{"}"}</span>
      </div>

      <div>
        <h1 className="text-h1">{t("forbidden.title")}</h1>
        <p className="mx-auto mt-2.5 max-w-[520px] text-body-lg text-muted-foreground">
          {t("forbidden.description", { role: roleName(requiredRole) })}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5">
        <Link
          to={PATHS.DASHBOARD}
          className={cn(buttonVariants(), "h-11 px-5 text-[15px] shadow-sm")}
        >
          <ArrowLeftIcon aria-hidden="true" />
          {t("forbidden.backHome")}
        </Link>
        {admins.length > 0 && (
          <a
            href={requestHref}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 px-5 text-[15px] shadow-sm"
            )}
          >
            <MailIcon aria-hidden="true" />
            {t("forbidden.requestAccess")}
          </a>
        )}
      </div>

      {/* The blocked request, terminal style */}
      {from && (
        <div className="w-full max-w-[560px] overflow-hidden rounded-xl border border-code-border bg-code text-left font-mono text-mono">
          <div className="flex h-9 items-center gap-1.5 border-b border-[rgba(145,158,171,0.16)] bg-code-head px-3.5">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                aria-hidden="true"
                className="size-2.5 rounded-full bg-[#454F5B]"
              />
            ))}
            <span className="ms-2 text-caption text-[#919EAB]">
              request.log
            </span>
          </div>
          <div className="px-[18px] py-3.5 text-code-foreground">
            <p className="break-all">
              <span className="text-[#C684FF]">GET</span> {from}
            </p>
            <p>
              <span className="text-[#919EAB]">→</span>{" "}
              <span className="font-semibold text-[#FFD666]">
                {t("forbidden.log.status")}
              </span>
            </p>
            <p className="text-[#919EAB] italic">
              {permission
                ? t("forbidden.log.withPermission", {
                    role: roleName(currentUser.role).toLowerCase(),
                    permission,
                  })
                : t("forbidden.log.withoutPermission", {
                    role: roleName(currentUser.role).toLowerCase(),
                  })}
            </p>
          </div>
        </div>
      )}

      <Card className="w-full max-w-[560px] text-left">
        <CardContent className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[10px] bg-muted p-3.5">
              <span className="text-caption text-muted-foreground">
                {t("forbidden.yourRole")}
              </span>
              <div className="mt-1.5">
                <RoleBadge role={currentUser.role} />
              </div>
            </div>
            <div className="rounded-[10px] bg-primary-soft p-3.5">
              <span className="text-caption text-muted-foreground">
                {t("forbidden.requiredRole")}
              </span>
              <div className="mt-1.5">
                <RoleBadge role={requiredRole} />
              </div>
            </div>
          </div>

          {admins.length > 0 && (
            <>
              <h2 className="mt-1 text-sm leading-5 font-semibold">
                {t("forbidden.admins")}
              </h2>
              <ul className="divide-y divide-border">
                {admins.map((admin) => (
                  <li
                    key={admin.id}
                    className="flex items-center gap-2.5 py-2.5"
                  >
                    <UserAvatar user={admin} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-sm font-semibold">
                        {admin.name}
                      </p>
                      <p className="truncate text-caption text-muted-foreground">
                        {t("forbidden.adminTitle")}
                      </p>
                    </div>
                    <a
                      href={mailto([admin.email])}
                      aria-label={t("forbidden.messageLabel", {
                        name: admin.name,
                      })}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "sm" }),
                        "h-8"
                      )}
                    >
                      <MessageCircleIcon aria-hidden="true" />
                      {t("forbidden.message")}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
