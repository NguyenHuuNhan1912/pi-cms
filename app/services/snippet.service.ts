import {
  mockError,
  mockResponse,
  newId,
  paginate,
} from "~/services/mock.helper"
import { DEFAULT_PAGE_SIZE } from "~/shared/constants/common.constant"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import { MOCK_SNIPPETS } from "~/shared/constants/mock-snippet.constant"
import { EResourceStatus } from "~/shared/enums/common.enum"
import type {
  ISnippet,
  ISnippetParams,
  TSnippetPayload,
} from "~/shared/models/snippet.model"

// TODO(assumption): in-memory store until API_SNIPPET endpoints exist.
let store: ISnippet[] = structuredClone(MOCK_SNIPPETS)

const find = (idOrSlug: string) =>
  store.find((item) => item.id === idOrSlug || item.slug === idOrSlug)

function filterSnippets(params: ISnippetParams) {
  const keyword = params.keyword?.trim().toLowerCase()
  let items = store.filter((item) => {
    if (params.favoritesOnly && !item.isFavorite) return false
    if (params.status && item.status !== params.status) return false
    if (!params.status && item.status === EResourceStatus.Archived) return false
    if (params.language && item.language !== params.language) return false
    if (params.categoryId && item.categoryId !== params.categoryId) return false
    if (
      params.tags?.length &&
      !params.tags.every((tag) => item.tags.includes(tag))
    )
      return false
    if (keyword) {
      const haystack =
        `${item.name} ${item.description} ${item.tags.join(" ")}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }
    return true
  })

  const direction = params.sortDirection === "asc" ? 1 : -1
  const sortBy = params.sortBy ?? "updatedAt"
  items = [...items].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name) * direction
    if (sortBy === "copies") return (a.copies - b.copies) * direction
    if (sortBy === "createdAt")
      return a.createdAt.localeCompare(b.createdAt) * direction
    return a.updatedAt.localeCompare(b.updatedAt) * direction
  })
  return items
}

export const SnippetService = {
  GetListSnippet: (params: ISnippetParams = {}) =>
    mockResponse(
      paginate(
        filterSnippets(params),
        params.page,
        params.size ?? DEFAULT_PAGE_SIZE
      )
    ),

  /** Counts for the list tabs: All / Favorites / Drafts / Archived. */
  GetSnippetCounts: () =>
    mockResponse({
      all: store.filter((item) => item.status !== EResourceStatus.Archived)
        .length,
      favorites: store.filter((item) => item.isFavorite).length,
      drafts: store.filter((item) => item.status === EResourceStatus.Draft)
        .length,
      archived: store.filter((item) => item.status === EResourceStatus.Archived)
        .length,
    }),

  GetDetailSnippet: (idOrSlug: string) => {
    const item = find(idOrSlug)
    return item ? mockResponse(item) : mockError("Snippet not found", 404)
  },

  /** Same category or shared tags, most copied first. */
  GetRelatedSnippet: (id: string, limit = 4) => {
    const base = find(id)
    if (!base) return mockResponse<ISnippet[]>([])
    const related = store
      .filter(
        (item) =>
          item.id !== base.id && item.status !== EResourceStatus.Archived
      )
      .map((item) => ({
        item,
        score:
          (item.categoryId === base.categoryId ? 2 : 0) +
          item.tags.filter((tag) => base.tags.includes(tag)).length,
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || b.item.copies - a.item.copies)
      .slice(0, limit)
      .map(({ item }) => item)
    return mockResponse(related)
  },

  /** `true` when the slug is free (ignoring `excludeId`). */
  CheckSlug: (slug: string, excludeId?: string) => {
    const owner = store.find(
      (item) => item.slug === slug && item.id !== excludeId
    )
    return mockResponse({ available: !owner, usedBy: owner?.name ?? null }, 150)
  },

  CreateSnippet: (payload: TSnippetPayload) => {
    const now = new Date().toISOString()
    const item: ISnippet = {
      ...payload,
      id: newId("s"),
      authorId: payload.authorId || MOCK_CURRENT_USER.id,
      version: 1,
      history: [
        {
          version: 1,
          authorId: MOCK_CURRENT_USER.id,
          summary: "Initial version",
          updatedAt: now,
        },
      ],
      copies: 0,
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
    }
    store = [item, ...store]
    return mockResponse(item, 400)
  },

  UpdateSnippet: (id: string, payload: Partial<TSnippetPayload>) => {
    const current = find(id)
    if (!current) return mockError("Snippet not found", 404)
    const now = new Date().toISOString()
    const version = current.version + 1
    const updated: ISnippet = {
      ...current,
      ...payload,
      version,
      history: [
        {
          version,
          authorId: MOCK_CURRENT_USER.id,
          summary: "Updated",
          updatedAt: now,
        },
        ...current.history,
      ],
      updatedAt: now,
    }
    store = store.map((item) => (item.id === current.id ? updated : item))
    return mockResponse(updated, 400)
  },

  DuplicateSnippet: (id: string) => {
    const current = find(id)
    if (!current) return mockError("Snippet not found", 404)
    const now = new Date().toISOString()
    const copy: ISnippet = {
      ...structuredClone(current),
      id: newId("s"),
      slug: `${current.slug}-copy`,
      name: `${current.name} (copy)`,
      status: EResourceStatus.Draft,
      authorId: MOCK_CURRENT_USER.id,
      version: 1,
      history: [
        {
          version: 1,
          authorId: MOCK_CURRENT_USER.id,
          summary: "Duplicated",
          updatedAt: now,
        },
      ],
      copies: 0,
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
    }
    store = [copy, ...store]
    return mockResponse(copy)
  },

  DeleteSnippet: (id: string) => {
    store = store.filter((item) => item.id !== id)
    return mockResponse({ id })
  },

  /** Restores a deleted snippet (toast "Undo"). */
  RestoreSnippet: (snippet: ISnippet) => {
    if (!find(snippet.id)) store = [snippet, ...store]
    return mockResponse(snippet, 100)
  },

  ToggleFavorite: (id: string) => {
    const current = find(id)
    if (!current) return mockError("Snippet not found", 404)
    const updated = { ...current, isFavorite: !current.isFavorite }
    store = store.map((item) => (item.id === current.id ? updated : item))
    return mockResponse(updated, 120)
  },

  /** Counts a copy for "Most used" stats. */
  TrackCopy: (id: string) => {
    store = store.map((item) =>
      item.id === id ? { ...item, copies: item.copies + 1 } : item
    )
    return mockResponse({ id }, 50)
  },
}
