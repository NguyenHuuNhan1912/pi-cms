import type { TSnippetFormValues } from "~/helpers/schemas/snippet.schema"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import {
  ECodeLanguage,
  EResourceStatus,
  EVisibility,
} from "~/shared/enums/common.enum"
import type { ISnippet, TSnippetPayload } from "~/shared/models/snippet.model"

import {
  defaultFileName,
  LANGUAGE_EXTENSION,
  languageFromFileName,
} from "../utils"

/** `example.tsx` for TypeScript (usage is usually JSX), else `example.<ext>`. */
export const defaultUsageFileName = (language: ECodeLanguage) =>
  `example.${language === ECodeLanguage.TypeScript ? "tsx" : LANGUAGE_EXTENSION[language]}`

export function toFormValues(snippet?: ISnippet): TSnippetFormValues {
  if (!snippet) {
    return {
      name: "",
      slug: "",
      description: "",
      language: ECodeLanguage.TypeScript,
      fileName: "",
      code: "",
      usageFileName: defaultUsageFileName(ECodeLanguage.TypeScript),
      usageCode: "",
      notes: "",
      categoryId: "",
      tags: [],
      visibility: EVisibility.Team,
      status: EResourceStatus.Draft,
    }
  }
  return {
    name: snippet.name,
    slug: snippet.slug,
    description: snippet.description,
    language: snippet.language,
    fileName: snippet.fileName,
    code: snippet.code,
    usageFileName:
      snippet.usage?.fileName ?? defaultUsageFileName(snippet.language),
    usageCode: snippet.usage?.code ?? "",
    notes: snippet.notes.join("\n"),
    categoryId: snippet.categoryId,
    tags: snippet.tags,
    visibility: snippet.visibility,
    status: snippet.status,
  }
}

export function toPayload(
  values: TSnippetFormValues,
  snippet?: ISnippet
): TSnippetPayload {
  const name = values.name.trim()
  const usageCode = values.usageCode.trim() ? values.usageCode : ""
  return {
    name,
    slug: values.slug.trim(),
    description: values.description.trim(),
    language: values.language,
    categoryId: values.categoryId,
    tags: values.tags,
    status: values.status,
    visibility: values.visibility,
    // TODO(assumption): the signed-in user authors new snippets
    authorId: snippet?.authorId ?? MOCK_CURRENT_USER.id,
    fileName: values.fileName || defaultFileName(name, values.language),
    code: values.code,
    usage: usageCode
      ? {
          description: snippet?.usage?.description ?? "",
          fileName:
            values.usageFileName || defaultUsageFileName(values.language),
          language: languageFromFileName(values.usageFileName, values.language),
          code: usageCode,
        }
      : undefined,
    notes: values.notes
      .split("\n")
      .map((note) => note.trim())
      .filter(Boolean),
    framework: snippet?.framework,
    // Highlighted lines only make sense for the code they were picked for
    highlightLines:
      snippet && snippet.code === values.code
        ? snippet.highlightLines
        : undefined,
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
