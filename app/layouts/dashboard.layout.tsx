import { cn } from "~/lib/utils"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Outlet, useLocation } from "react-router"

import { AppHeader } from "~/components/header/app-header"
import { CommandPalette } from "~/components/header/command-palette"
import { RouteLoading } from "~/components/loading"
import { AppSidebar } from "~/components/sidebar/app-sidebar"
import { Sheet, SheetContent, SheetTitle } from "~/components/ui/sheet"
import { authHelper } from "~/helpers/auth.helper"
import { useUiStore } from "~/stores/ui.store"

import type { Route } from "./+types/dashboard.layout"

/** Every /dashboard/* page needs a session; otherwise → /auth/login?redirectTo=… */
export const clientLoader = ({ request }: Route.ClientLoaderArgs) =>
  authHelper.handleProtectedRoute("PRIVATE", request)

/**
 * App shell.
 * ≥ 1024 px: sidebar 260, collapsible to 72 · 640–1023: 72 px icon rail ·
 * < 640: drawer. Content max 1320 px, padding 32 / 20 / 16, top 28.
 */
export default function DashboardLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const collapsed = useUiStore((state) => state.sidebarCollapsed)
  const toggleSidebar = useUiStore((state) => state.toggleSidebar)
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen)
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen)
  const density = useUiStore((state) => state.density)

  // Close the drawer after navigating
  useEffect(() => setMobileNavOpen(false), [pathname, setMobileNavOpen])

  return (
    <div className="flex min-h-svh bg-background" data-density={density}>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 border-e border-border lg:block",
          collapsed ? "w-sidebar-collapsed" : "w-sidebar"
        )}
      >
        <AppSidebar collapsed={collapsed} onToggle={toggleSidebar} />
      </aside>

      {/* Tablet icon rail */}
      <aside className="sticky top-0 hidden h-svh w-sidebar-collapsed shrink-0 border-e border-border sm:block lg:hidden">
        <AppSidebar collapsed hideToggle />
      </aside>

      {/* Mobile drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          side="left"
          className="w-sidebar max-w-[85vw] gap-0 p-0"
          showCloseButton={false}
        >
          <SheetTitle className="sr-only">{t("nav.mainNavigation")}</SheetTitle>
          <AppSidebar
            hideToggle
            onNavigate={() => setMobileNavOpen(false)}
            className="w-full"
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 px-4 pt-6 pb-10 sm:px-5 lg:px-8 lg:pt-7">
          <div className="mx-auto w-full max-w-content">
            <Outlet />
          </div>
        </main>
      </div>

      <RouteLoading />
      <CommandPalette />
    </div>
  )
}
