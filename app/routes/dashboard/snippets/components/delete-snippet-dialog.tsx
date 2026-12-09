import { Trash2Icon } from "lucide-react"
import { useTranslation } from "react-i18next"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog"
import type { ISnippet } from "~/shared/models/snippet.model"

interface IDeleteSnippetDialogProps {
  snippet: ISnippet | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  loading?: boolean
}

export function DeleteSnippetDialog({
  snippet,
  onOpenChange,
  onConfirm,
  loading,
}: IDeleteSnippetDialogProps) {
  const { t } = useTranslation("snippets")

  return (
    <AlertDialog open={Boolean(snippet)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="size-12 rounded-lg bg-error-bg text-error-fg">
            <Trash2Icon className="size-6" aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-h4">
            {t("delete.title", { name: snippet?.name ?? "" })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("delete.description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common:actions.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            loading={loading}
            onClick={onConfirm}
          >
            {t("common:actions.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
