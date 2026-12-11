import {
  KeyboardIcon,
  LogOutIcon,
  SettingsIcon,
  StarIcon,
  UserIcon,
} from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"

import { UserAvatar } from "~/components/common/user-avatar"
import { AlertDialogCustom } from "~/components/customs/alert-dialog-custom"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { Skeleton } from "~/components/ui/skeleton"
import { useLogout, useProfile } from "~/hooks/apis/use-auth-api"
import { PATHS } from "~/shared/constants/routes.constant"

export function ProfileMenu() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const logout = useLogout()
  const { data: profile, isPending } = useProfile()
  const [confirmLogout, setConfirmLogout] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("header.accountMenu")}
          className="relative inline-flex size-9 items-center justify-center rounded-full outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {profile ? (
            <UserAvatar user={profile} />
          ) : (
            <Skeleton className="size-8 rounded-full" />
          )}
          <span
            aria-hidden="true"
            className="absolute end-0.5 bottom-0.5 size-2.5 rounded-full bg-success-solid ring-2 ring-header"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-60">
          <div className="flex items-center gap-3 px-2 py-2">
            {profile ? (
              <UserAvatar user={profile} size="lg" />
            ) : (
              <Skeleton className="size-9 rounded-full" />
            )}
            <div className="min-w-0 flex-1">
              {profile ? (
                <>
                  <p className="truncate text-body-sm font-semibold">
                    {profile.name}
                  </p>
                  <p className="truncate text-caption text-muted-foreground">
                    {profile.email}
                  </p>
                </>
              ) : isPending ? (
                <div className="flex flex-col gap-1.5" aria-hidden="true">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-36" />
                </div>
              ) : (
                <p className="text-body-sm text-muted-foreground">
                  {t("header.profileUnavailable")}
                </p>
              )}
            </div>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => navigate(`${PATHS.SETTINGS}#profile`)}
            >
              <UserIcon aria-hidden="true" />
              {t("header.profile")}
              <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(PATHS.SETTINGS)}>
              <SettingsIcon aria-hidden="true" />
              {t("nav.settings")}
              <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <KeyboardIcon aria-hidden="true" />
              {t("header.keyboardShortcuts")}
              <DropdownMenuShortcut>?</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(PATHS.SNIPPET_FAVORITES)}>
              <StarIcon aria-hidden="true" />
              {t("header.myFavorites")}
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={logout.isPending}
            onClick={() => setConfirmLogout(true)}
          >
            <LogOutIcon aria-hidden="true" />
            {t("header.logout")}
            <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialogCustom
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title={t("header.logoutConfirmTitle")}
        description={t("header.logoutConfirmDescription")}
        okText={t("header.logout")}
        destructive
        loading={logout.isPending}
        onOk={() => logout.mutate()}
      />
    </>
  )
}
