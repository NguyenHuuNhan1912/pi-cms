import type { ReactNode } from "react"

import { toast } from "~/lib/toast"

interface IActionToastOptions {
  title: ReactNode
  description?: ReactNode
  tone?: "success" | "info"
  /** e.g. "Undo"; the toast closes after the click. */
  action?: { label: ReactNode; onClick: () => void }
  duration?: number
}

/** Snippet toasts with an optional action: the app toast card (`~/lib/toast`). */
export function showActionToast({
  title,
  tone = "success",
  ...options
}: IActionToastOptions) {
  return toast[tone](title, options)
}
