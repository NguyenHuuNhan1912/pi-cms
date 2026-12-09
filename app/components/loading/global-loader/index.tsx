import { useEffect } from "react"
import { useTranslation } from "react-i18next"

import { cn } from "~/lib/utils"
import { useGlobalLoaderStore } from "~/stores/global-loader.store"

import styles from "./styles.module.css"

/**
 * Full-screen loader while a `useMutationApi` call runs (from hrm-cms-fe):
 * blurred backdrop, three pulsing bars, page scroll locked. Shows at once;
 * the store keeps it up for a minimum time so it never just flickers.
 */
export function GlobalLoader() {
  const { t } = useTranslation()
  const isLoading = useGlobalLoaderStore((state) => state.pending > 0)

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", isLoading)
    return () => document.body.classList.remove("overflow-hidden")
  }, [isLoading])

  if (!isLoading) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-0 z-[999] flex items-center justify-center bg-foreground/20 backdrop-blur-sm",
        styles.overlay
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative block h-10 w-2 rounded bg-brand",
          styles.loader
        )}
      />
      <span className="sr-only">{t("loading.processing")}</span>
    </div>
  )
}
