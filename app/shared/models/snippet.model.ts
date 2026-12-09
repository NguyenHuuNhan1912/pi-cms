import type {
  ECodeLanguage,
  EResourceStatus,
  EVisibility,
} from "~/shared/enums/common.enum"
import type { IBasePagination, IBaseSort } from "~/shared/models/common.model"

export interface ISnippetVersion {
  version: number
  authorId: string
  summary: string
  updatedAt: string
}

export interface ISnippet {
  id: string
  slug: string
  name: string
  description: string
  language: ECodeLanguage
  categoryId: string
  /** Tag names without `#`. */
  tags: string[]
  status: EResourceStatus
  visibility: EVisibility
  authorId: string
  /** e.g. `hooks/useDebounce.ts` */
  fileName: string
  code: string
  usage?: {
    description: string
    fileName: string
    language: ECodeLanguage
    code: string
  }
  notes: string[]
  framework?: string
  /** 1-based lines tinted in the detail code block. */
  highlightLines?: number[]
  version: number
  history: ISnippetVersion[]
  copies: number
  isFavorite: boolean
  createdAt: string
  updatedAt: string
}

export interface ISnippetParams extends IBasePagination, IBaseSort {
  keyword?: string
  language?: ECodeLanguage
  categoryId?: string
  tags?: string[]
  status?: EResourceStatus
  favoritesOnly?: boolean
}

export type TSnippetPayload = Omit<
  ISnippet,
  | "id"
  | "copies"
  | "isFavorite"
  | "createdAt"
  | "updatedAt"
  | "history"
  | "version"
>

/** List tabs; `favorites` is its own route (`/snippets/favorites`). */
export type TSnippetTab = "all" | "favorites" | "drafts" | "archived"

/** Sort options of the list toolbar, stored in the `sort` search param. */
export type TSnippetSort = "updated" | "oldest" | "name" | "copies" | "created"
