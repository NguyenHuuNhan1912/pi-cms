import { ThemeProvider as NextThemesProvider } from "next-themes"
import type { ReactNode } from "react"

import { STORAGE_KEYS } from "~/shared/constants/common.constant"
import { ETheme } from "~/shared/enums/common.enum"

/** Light / Dark / System; toggles the `dark` class on <html>. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={ETheme.System}
      enableSystem
      disableTransitionOnChange
      storageKey={STORAGE_KEYS.THEME}
    >
      {children}
    </NextThemesProvider>
  )
}
