import type { ReactNode } from "react"
import { I18nextProvider } from "react-i18next"

import { GlobalLoader } from "~/components/loading"
import { Toaster } from "~/components/ui/sonner"
import { TooltipProvider } from "~/components/ui/tooltip"
import i18n from "~/lib/i18n"
import { QueryProvider } from "~/providers/query-provider"
import { ThemeProvider } from "~/providers/theme-provider"

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <QueryProvider>
          <TooltipProvider delay={300}>
            {children}
            <Toaster />
            <GlobalLoader />
          </TooltipProvider>
        </QueryProvider>
      </ThemeProvider>
    </I18nextProvider>
  )
}
