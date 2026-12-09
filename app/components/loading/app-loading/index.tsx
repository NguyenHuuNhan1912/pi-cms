import { cn } from "~/lib/utils"

import styles from "./styles.module.css"

/**
 * Splash while the SPA boots (root `HydrateFallback`), from hrm-cms-fe:
 * two morphing squares around the pulsing PI-CMS mark.
 * No i18n here: it renders before translations are guaranteed.
 */
export function AppLoading() {
  return (
    <div
      role="status"
      aria-label="Loading PI-CMS"
      className="fixed inset-0 z-9999 flex items-center justify-center bg-background"
    >
      <div className="relative flex size-30 items-center justify-center">
        <span
          aria-hidden="true"
          className={cn(
            "absolute size-25 border-[3px] border-brand/40",
            styles.boxOne
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute size-30 border-8 border-brand/40",
            styles.boxTwo
          )}
        />
        <img
          src="/favicon.svg"
          alt=""
          aria-hidden="true"
          className={cn("size-14", styles.logo)}
        />
      </div>
    </div>
  )
}
