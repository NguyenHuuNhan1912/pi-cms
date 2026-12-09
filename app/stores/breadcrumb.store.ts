import { useEffect } from "react"
import { create } from "zustand"

interface IBreadcrumbState {
  /** Last crumb on detail pages, e.g. a snippet name. */
  current: string | null
  setCurrent: (value: string | null) => void
}

export const useBreadcrumbStore = create<IBreadcrumbState>((set) => ({
  current: null,
  setCurrent: (current) => set({ current }),
}))

/** Shows `label` as the last breadcrumb while the page is mounted. */
export function useBreadcrumb(label: string | null | undefined) {
  const setCurrent = useBreadcrumbStore((state) => state.setCurrent)
  useEffect(() => {
    setCurrent(label ?? null)
    return () => setCurrent(null)
  }, [label, setCurrent])
}
