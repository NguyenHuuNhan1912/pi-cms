import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"
import { toast } from "~/lib/toast"

import { commonHelper } from "~/helpers/common.helper"
import { useSnippetMutations } from "~/hooks/apis/use-snippet-api"
import { usePermission } from "~/hooks/use-permission"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ISnippet } from "~/shared/models/snippet.model"

import { countLines, fileBaseName } from "../utils"
import { showActionToast } from "./action-toast"

/**
 * Last text this page put on the clipboard, so "Undo" can put it back.
 * TODO(assumption): reading the clipboard needs a permission prompt, so Undo
 * restores the previous text copied from PI-CMS (or clears the clipboard).
 */
let lastCopiedText: string | null = null

export interface ISnippetActions {
  /** Admin: edit, duplicate, delete and favorite are offered. */
  canManage: boolean
  view: (snippet: ISnippet) => void
  edit: (snippet: ISnippet) => void
  duplicate: (snippet: ISnippet) => void
  copyCode: (snippet: ISnippet) => void
  requestDelete: (snippet: ISnippet) => void
  toggleFavorite: (snippet: ISnippet) => void
}

interface IUseSnippetActionsOptions {
  /** e.g. leave the detail page once its snippet is deleted. */
  onDeleted?: (snippet: ISnippet) => void
}

/** Row / detail actions with their toasts (copy, duplicate, delete + undo). */
export function useSnippetActions({
  onDeleted,
}: IUseSnippetActionsOptions = {}) {
  const { t } = useTranslation("snippets")
  const navigate = useNavigate()
  const mutations = useSnippetMutations()
  const { canManage } = usePermission()
  const [pendingDelete, setPendingDelete] = useState<ISnippet | null>(null)

  const copyCode = async (snippet: ISnippet) => {
    const previous = lastCopiedText
    if (!(await commonHelper.copyToClipboard(snippet.code))) {
      toast.error(t("toast.copyFailed"))
      return
    }
    lastCopiedText = snippet.code
    // Writing copy_count is an update: read-only users can copy, not count
    if (canManage) mutations.trackCopy.mutate(snippet)
    showActionToast({
      title: t("common:toast.copied"),
      description: `${fileBaseName(snippet.fileName || snippet.name)} · ${t(
        "lines",
        { count: countLines(snippet.code) }
      )}`,
      action: {
        label: t("common:actions.undo"),
        onClick: () => {
          lastCopiedText = previous
          void commonHelper.copyToClipboard(previous ?? "")
        },
      },
    })
  }

  const duplicate = (snippet: ISnippet) => {
    mutations.duplicate.mutate(snippet, {
      onSuccess: (data) =>
        showActionToast({
          title: t("toast.duplicated"),
          description: data.name,
          action: {
            label: t("common:actions.view"),
            onClick: () => navigate(PATHS.SNIPPET_DETAIL(data.id)),
          },
        }),
      onError: () => toast.error(t("toast.genericError")),
    })
  }

  const toggleFavorite = (snippet: ISnippet) => {
    mutations.toggleFavorite.mutate(snippet, {
      onSuccess: (data) =>
        showActionToast({
          title: data.isFavorite
            ? t("toast.favoriteAdded")
            : t("toast.favoriteRemoved"),
          description: data.name,
          duration: 3000,
        }),
      onError: () => toast.error(t("toast.genericError")),
    })
  }

  const confirmDelete = async () => {
    const snippet = pendingDelete
    if (!snippet) return
    try {
      await mutations.remove.mutateAsync(snippet.id)
    } catch {
      toast.error(t("toast.genericError"))
      return
    }
    setPendingDelete(null)
    onDeleted?.(snippet)
    showActionToast({
      title: t("toast.deleted", { name: snippet.name }),
      description: t("toast.deletedHint"),
      action: {
        label: t("common:actions.undo"),
        onClick: () =>
          mutations.restore.mutate(snippet, {
            onSuccess: () =>
              showActionToast({
                title: t("toast.restored", { name: snippet.name }),
                duration: 3000,
              }),
          }),
      },
    })
  }

  const actions: ISnippetActions = {
    canManage,
    view: (snippet) => navigate(PATHS.SNIPPET_DETAIL(snippet.id)),
    edit: (snippet) => navigate(PATHS.SNIPPET_EDIT(snippet.id)),
    duplicate,
    copyCode: (snippet) => void copyCode(snippet),
    requestDelete: setPendingDelete,
    toggleFavorite,
  }

  return {
    actions,
    pendingDelete,
    setPendingDelete,
    confirmDelete,
    isDeleting: mutations.remove.isPending,
  }
}
