import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog"

interface IAlertDialogCustomProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Confirm button text; "OK" by default. */
  okText?: ReactNode
  /** Cancel button text; "Cancel" by default. */
  cancelText?: ReactNode
  onOk: () => void
  /** Red confirm button, for destructive or session-ending actions. */
  destructive?: boolean
  /** Spinner on the confirm button while the action runs. */
  loading?: boolean
}

/** Confirm / cancel dialog: Cancel (or Esc) only closes it. */
export function AlertDialogCustom({
  open,
  onOpenChange,
  title,
  description,
  okText,
  cancelText,
  onOk,
  destructive,
  loading,
}: IAlertDialogCustomProps) {
  const { t } = useTranslation()
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            {cancelText ?? t("actions.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            loading={loading}
            onClick={onOk}
          >
            {okText ?? t("actions.ok")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
