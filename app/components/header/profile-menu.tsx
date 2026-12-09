import {
  KeyboardIcon,
  LogOutIcon,
  SettingsIcon,
  StarIcon,
  UserIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"

import { UserAvatar } from "~/components/common/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { useLogout } from "~/hooks/apis/use-auth-api"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import { PATHS } from "~/shared/constants/routes.constant"

export function ProfileMenu() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const logout = useLogout()
  const user = MOCK_CURRENT_USER

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("header.accountMenu")}
        className="relative inline-flex size-9 items-center justify-center rounded-full outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
      >
        <UserAvatar user={user} />
        <span
          aria-hidden="true"
          className="absolute end-0.5 bottom-0.5 size-2.5 rounded-full bg-success-solid ring-2 ring-header"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <div className="flex items-center gap-3 px-2 py-2">
          <UserAvatar user={user} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-body-sm font-semibold">{user.name}</p>
            <p className="truncate text-caption text-muted-foreground">
              {user.email}
            </p>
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
          onClick={() => logout.mutate()}
        >
          <LogOutIcon aria-hidden="true" />
          {t("header.logout")}
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
