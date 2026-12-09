import { z } from "zod"

import {
  ECodeLanguage,
  EResourceStatus,
  EVisibility,
} from "~/shared/enums/common.enum"

export const SNIPPET_LIMITS = {
  NAME: 80,
  SLUG: 80,
  DESCRIPTION: 160,
  TAGS: 6,
} as const

/** Lowercase words joined by single dashes, e.g. `use-throttle`. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Create / edit snippet form. Messages are i18n keys of the `snippets`
 * namespace (`validation.*`), translated where they are rendered.
 */
export const snippetSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "validation.nameRequired")
    .max(SNIPPET_LIMITS.NAME, "validation.nameMax"),
  slug: z
    .string()
    .trim()
    .min(1, "validation.slugRequired")
    .max(SNIPPET_LIMITS.SLUG, "validation.slugMax")
    .regex(SLUG_PATTERN, "validation.slugFormat"),
  description: z
    .string()
    .max(SNIPPET_LIMITS.DESCRIPTION, "validation.descriptionMax"),
  language: z.enum(ECodeLanguage, "validation.languageRequired"),
  fileName: z.string().trim(),
  code: z
    .string()
    .refine((value) => value.trim().length > 0, "validation.codeRequired"),
  usageFileName: z.string().trim(),
  usageCode: z.string(),
  notes: z.string(),
  categoryId: z.string().min(1, "validation.categoryRequired"),
  tags: z.array(z.string()).max(SNIPPET_LIMITS.TAGS, "validation.tagsMax"),
  visibility: z.enum(EVisibility),
  status: z.enum(EResourceStatus),
})

export type TSnippetFormValues = z.infer<typeof snippetSchema>
