import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { commonHelper } from "~/helpers/common.helper"
import { toast } from "~/lib/toast"
import { COPY_FEEDBACK_MS } from "~/shared/constants/common.constant"

interface IUseCopyOptions {
  /** How long `copied` stays true (ms). */
  timeout?: number
  /** Toast on success / failure; off when the caller shows its own. */
  notify?: boolean
}

/**
 * Copies text, toasts the result and stays in the `copied` state for 1.8 s.
 */
export function useCopy({
  timeout = COPY_FEEDBACK_MS,
  notify = true,
}: IUseCopyOptions = {}) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text: string) => {
      const ok = await commonHelper.copyToClipboard(text)
      if (!ok) {
        if (notify) toast.error(t("toast.copyFailed"), { id: "copy" })
        return false
      }
      if (notify) toast.success(t("toast.copied"), { id: "copy" })
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), timeout)
      return true
    },
    [timeout, notify, t]
  )

  return { copied, copy }
}
