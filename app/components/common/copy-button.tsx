import { cn } from "~/lib/utils"
import { CheckIcon, CopyIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { Button, type IButtonProps } from "~/components/ui/button"
import { useCopy } from "~/hooks/use-copy"

interface ICopyButtonProps extends Omit<IButtonProps, "onClick" | "children"> {
  text: string
  /** Label in the idle state; defaults to "Copy". */
  label?: string
  /** Icon-only button (needs `aria-label` from `label`). */
  iconOnly?: boolean
  onCopied?: () => void
}

/** Swaps to a success state for 1.8 s after copying, then returns. */
export function CopyButton({
  text,
  label,
  iconOnly,
  onCopied,
  variant = "outline",
  size = "sm",
  className,
  ...props
}: ICopyButtonProps) {
  const { t } = useTranslation()
  const { copied, copy } = useCopy()
  const idleLabel = label ?? t("actions.copy")

  const handleClick = async () => {
    if (await copy(text)) onCopied?.()
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={iconOnly ? (size === "sm" ? "icon-sm" : "icon") : size}
      aria-label={iconOnly ? idleLabel : undefined}
      onClick={handleClick}
      className={cn(copied && "text-success-fg", className)}
      {...props}
    >
      {copied ? (
        <CheckIcon aria-hidden="true" />
      ) : (
        <CopyIcon aria-hidden="true" />
      )}
      {!iconOnly && (copied ? t("actions.copied") : idleLabel)}
      <span aria-live="polite" className="sr-only">
        {copied ? t("toast.copied") : ""}
      </span>
    </Button>
  )
}
