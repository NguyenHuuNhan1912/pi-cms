import { cn } from "~/lib/utils"
import { ChevronRightIcon, MenuIcon, SearchIcon } from "lucide-react"
import { Fragment } from "react"
import { useTranslation } from "react-i18next"
import { Link, useLocation } from "react-router"

import { NotificationsMenu } from "~/components/header/notifications-menu"
import { LanguageMenu, ThemeMenu } from "~/components/header/preference-menus"
import { ProfileMenu } from "~/components/header/profile-menu"
import { Button } from "~/components/ui/button"
import { getBreadcrumb } from "~/helpers/layout.helper"
import { PATHS } from "~/shared/constants/routes.constant"
import { useBreadcrumbStore } from "~/stores/breadcrumb.store"
import { useUiStore } from "~/stores/ui.store"

function Breadcrumbs() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const current = useBreadcrumbStore((state) => state.current)
  const match = getBreadcrumb(pathname)

  // `show` = breakpoint from which a non-last crumb (and its separator) appears
  const crumbs: { label: string; to?: string; show: string }[] = [
    { label: t("appName"), to: PATHS.DASHBOARD, show: "sm:flex" },
  ]
  if (match) {
    crumbs.push({ label: t(match.sectionKey), show: "xl:flex" })
    crumbs.push({
      label: t(match.pageKey),
      to: current ? match.to : undefined,
      show: "md:flex",
    })
  }
  if (current) crumbs.push({ label: current, show: "flex" })

  return (
    <nav
      aria-label={t("header.breadcrumb")}
      className="min-w-0 flex-1 overflow-hidden"
    >
      <ol className="flex items-center gap-1.5 text-sm leading-5 whitespace-nowrap">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          // The first crumb shows from `sm`, so a separator is visible exactly
          // when the crumb after it is (the last crumb always is, from `sm`).
          const separator = `hidden ${last ? "sm:flex" : crumb.show}`
          return (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 && (
                <li
                  aria-hidden="true"
                  className={cn("shrink-0 text-muted-foreground", separator)}
                >
                  <ChevronRightIcon className="size-4" />
                </li>
              )}
              <li
                aria-current={last ? "page" : undefined}
                className={
                  last
                    ? "block min-w-0 truncate font-semibold text-foreground"
                    : cn(
                        "hidden shrink-0 font-medium text-muted-foreground",
                        crumb.show
                      )
                }
              >
                {crumb.to && !last ? (
                  <Link to={crumb.to} className="hover:text-foreground">
                    {crumb.label}
                  </Link>
                ) : (
                  crumb.label
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

/** Header: 64 px, sticky, 1 px bottom border. */
export function AppHeader() {
  const { t } = useTranslation()
  const setCommandOpen = useUiStore((state) => state.setCommandOpen)
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen)

  return (
    <header className="sticky top-0 z-30 flex h-header shrink-0 items-center gap-2 border-b border-border bg-header px-4 sm:gap-4 sm:px-5 lg:ps-8 lg:pe-6">
      <Button
        variant="ghost"
        size="icon"
        className="-ms-1 text-muted-foreground sm:hidden"
        aria-label={t("nav.openMenu")}
        onClick={() => setMobileNavOpen(true)}
      >
        <MenuIcon className="size-5" aria-hidden="true" />
      </Button>

      <Breadcrumbs />

      <button
        type="button"
        aria-label={t("header.searchLabel")}
        onClick={() => setCommandOpen(true)}
        className="flex h-9 min-w-9 shrink-0 items-center gap-2 overflow-hidden rounded-md border border-border bg-muted px-2 text-sm text-muted-foreground transition-colors hover:bg-accent md:w-[280px] md:shrink md:ps-2.5 md:pe-1.5"
      >
        <SearchIcon className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden min-w-0 flex-1 truncate text-start md:block">
          {t("header.search")}
        </span>
        <kbd className="hidden h-5 items-center rounded-xs border border-border bg-card px-1.5 font-mono text-[11px] font-medium text-muted-foreground md:inline-flex">
          ⌘K
        </kbd>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        <div className="hidden items-center gap-1 sm:flex">
          <LanguageMenu />
          <ThemeMenu />
        </div>
        <NotificationsMenu />
        <div
          aria-hidden="true"
          className="mx-1.5 hidden h-6 w-px bg-border sm:block"
        />
        <ProfileMenu />
      </div>
    </header>
  )
}
