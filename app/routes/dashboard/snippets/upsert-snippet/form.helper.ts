import type { TSnippetFormValues } from "~/helpers/schemas/snippet.schema"
import { ECodeLanguage } from "~/shared/enums/common.enum"
import { useUiStore } from "~/stores/ui.store"
import type { ISnippet, TSnippetPayload } from "~/shared/models/snippet.model"

import { defaultFileName } from "../utils"

/**
 * @param collectionId the collection select value of the snippet's category
 *   (see `collectionHelper.formValueOf`); ignored for a new snippet.
 */
export function toFormValues(
  snippet?: ISnippet,
  collectionId = ""
): TSnippetFormValues {
  if (!snippet) {
    return {
      name: "",
      slug: "",
      description: "",
      language: ECodeLanguage.TypeScript,
      fileName: "",
      code: "",
      usageCode: "",
      notes: "",
      collectionId: "",
      categoryId: "",
      tags: [],
      // A new snippet starts in the author's current code theme
      theme: useUiStore.getState().codeTheme,
    }
  }
  return {
    name: snippet.name,
    slug: snippet.slug,
    description: snippet.description,
    language: snippet.language,
    fileName: snippet.fileName,
    code: snippet.code,
    usageCode: snippet.usage,
    notes: snippet.notes.join("\n"),
    collectionId,
    categoryId: snippet.categoryId,
    tags: snippet.tags,
    // Saved before themes existed: the author's current one
    theme: snippet.theme ?? useUiStore.getState().codeTheme,
  }
}

export function toPayload(values: TSnippetFormValues): TSnippetPayload {
  const name = values.name.trim()
  return {
    name,
    slug: values.slug.trim(),
    description: values.description.trim(),
    language: values.language,
    categoryId: values.categoryId,
    tags: values.tags,
    theme: values.theme,
    fileName: values.fileName || defaultFileName(name, values.language),
    code: values.code,
    usage: values.usageCode.trim() ? values.usageCode : "",
    notes: values.notes
      .split("\n")
      .map((note) => note.trim())
      .filter(Boolean),
  }
}

/**
 * Autosaved create-form draft (this device only).
 * TODO(assumption): server-side drafts once the API supports them.
 */
const DRAFT_KEY = "pi-cms.snippet-draft"

export const snippetDraft = {
  read(): { values: TSnippetFormValues; savedAt: string } | null {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },
  write(values: TSnippetFormValues) {
    const savedAt = new Date().toISOString()
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, savedAt }))
    return savedAt
  },
  clear() {
    localStorage.removeItem(DRAFT_KEY)
  },
}
