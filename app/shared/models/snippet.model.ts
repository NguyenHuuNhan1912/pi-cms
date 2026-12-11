import type { TCodeTheme } from "~/lib/shiki"
import type { ECodeLanguage } from "~/shared/enums/common.enum"
import type { IBasePagination, IBaseSort } from "~/shared/models/common.model"

/**
 * `public.snippets` row as the API returns it (camelCased by the axios
 * interceptor), with its tags embedded through `snippet_tags`.
 */
export interface ISnippetRow {
  id: string
  categoryId: string
  title: string
  slug: string
  description: string | null
  code: string
  usageExample: string | null
  /** Free text, one note per line. */
  notes: string | null
  language: ECodeLanguage
  fileName: string | null
  /** Code theme id (`CODE_THEMES`); `null` for snippets saved before it. */
  theme: string | null
  isFavorite: boolean
  copyCount: number
  /** `auth.users.id` of the author. */
  createdBy: string | null
  createdAt: string
  updatedAt: string
  snippetTags?: { tags: { name: string } | null }[]
}

/** A snippet as the screens use it. */
export interface ISnippet {
  id: string
  slug: string
  /** DB `title`. */
  name: string
  description: string
  language: ECodeLanguage
  categoryId: string
  /** Tag names without `#`. */
  tags: string[]
  /** e.g. `hooks/useDebounce.ts`; derived from the name when empty. */
  fileName: string
  code: string
  /** DB `usage_example`; empty when there is none. */
  usage: string
  notes: string[]
  /** Its code theme; `null` = the viewer's own code theme setting. */
  theme: TCodeTheme | null
  isFavorite: boolean
  /** DB `copy_count`. */
  copies: number
  createdBy: string | null
  createdAt: string
  updatedAt: string
}

export interface ISnippetParams extends IBasePagination, IBaseSort {
  keyword?: string
  language?: ECodeLanguage
  categoryId?: string
  /** Tag names; a snippet must carry every one of them. */
  tags?: string[]
  favoritesOnly?: boolean
}

/** Create / update body (tags are written to `snippet_tags`). */
export type TSnippetPayload = Pick<
  ISnippet,
  | "name"
  | "slug"
  | "description"
  | "language"
  | "categoryId"
  | "tags"
  | "fileName"
  | "code"
  | "usage"
  | "notes"
  | "theme"
>

/** List tabs; `favorites` is its own route (`/snippets/favorites`). */
export type TSnippetTab = "all" | "favorites"

/** Sort options of the list toolbar, stored in the `sort` search param. */
export type TSnippetSort = "updated" | "oldest" | "name" | "copies" | "created"
