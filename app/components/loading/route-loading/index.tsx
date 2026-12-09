import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigation } from "react-router"

import { cn } from "~/lib/utils"
import { useUiStore } from "~/stores/ui.store"

import styles from "./styles.module.css"

/** Pages already opened once load instantly next time: no bar for them. */
const visitedPaths = new Set<string>()

/**
 * Indeterminate bar over the content area while a new route loads
 * (from hrm-cms-fe). Sits right of the sidebar and under the header.
 */
export function RouteLoading() {
  const { t } = useTranslation()
  const navigation = useNavigation()
  const location = useLocation()
  const collapsed = useUiStore((state) => state.sidebarCollapsed)

  useEffect(() => {
    visitedPaths.add(location.pathname)
  }, [location.pathname])

  const target = navigation.location?.pathname
  const isLoading =
    navigation.state !== "idle" && !!target && !visitedPaths.has(target)
  if (!isLoading) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed top-header right-0 bottom-0 left-0 z-40 flex items-center justify-center bg-background/70 backdrop-blur-sm",
        // Desktop sidebar 260 / 72 · tablet rail 72 · mobile drawer 0
        "sm:left-sidebar-collapsed",
        collapsed ? "lg:left-sidebar-collapsed" : "lg:left-sidebar",
        styles.overlay
      )}
    >
      <div className="relative h-1.5 w-75 max-w-[70%] overflow-hidden rounded-full bg-brand/15">
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-0 h-full rounded-full bg-brand",
            styles.bar
          )}
        />
      </div>
      <span className="sr-only">{t("loading.page")}</span>
    </div>
  )
}
