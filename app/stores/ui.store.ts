import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { TCodeTheme } from "~/lib/shiki"
import { STORAGE_KEYS } from "~/shared/constants/common.constant"

export type TDensity = "comfortable" | "compact"

interface IUiState {
  /** Sidebar: 260 px expanded / 72 px collapsed (desktop only). */
  sidebarCollapsed: boolean
  /** Mobile navigation sheet. */
  mobileNavOpen: boolean
  commandOpen: boolean
  density: TDensity
  /** Code font size in px (JetBrains Mono). */
  codeFontSize: number
  showLineNumbers: boolean
  /** Syntax theme of every code surface (editor and code blocks). */
  codeTheme: TCodeTheme

  toggleSidebar: () => void
  setSidebarCollapsed: (value: boolean) => void
  setMobileNavOpen: (value: boolean) => void
  setCommandOpen: (value: boolean) => void
  setCodeTheme: (value: TCodeTheme) => void
  setAppearance: (
    value: Partial<
      Pick<IUiState, "density" | "codeFontSize" | "showLineNumbers">
    >
  ) => void
}

export const useUiStore = create<IUiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      commandOpen: false,
      density: "comfortable",
      codeFontSize: 13,
      showLineNumbers: true,
      codeTheme: "pi-dark",

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      setCommandOpen: (commandOpen) => set({ commandOpen }),
      setCodeTheme: (codeTheme) => set({ codeTheme }),
      setAppearance: (value) => set(value),
    }),
    {
      name: STORAGE_KEYS.UI,
      partialize: ({
        sidebarCollapsed,
        density,
        codeFontSize,
        showLineNumbers,
        codeTheme,
      }) => ({
        sidebarCollapsed,
        density,
        codeFontSize,
        showLineNumbers,
        codeTheme,
      }),
    }
  )
)
