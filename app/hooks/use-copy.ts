import { useCallback, useEffect, useRef, useState } from "react"

import { commonHelper } from "~/helpers/common.helper"
import { COPY_FEEDBACK_MS } from "~/shared/constants/common.constant"

/** Copies text and stays in the `copied` state for 1.8 s, then returns. */
export function useCopy(timeout = COPY_FEEDBACK_MS) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text: string) => {
      const ok = await commonHelper.copyToClipboard(text)
      if (!ok) return false
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), timeout)
      return true
    },
    [timeout]
  )

  return { copied, copy }
}
