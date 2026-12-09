import { mockError, mockResponse, newId } from "~/services/mock.helper"
import {
  MOCK_CATEGORIES,
  MOCK_COLLECTIONS,
  MOCK_TAGS,
} from "~/shared/constants/mock-common.constant"
import type {
  ICategory,
  ICollection,
  ITaxonomyTag,
  TCategoryPayload,
  TCollectionPayload,
  TTagPayload,
} from "~/shared/models/taxonomy.model"

/** Colors offered for categories and tags (data colors, not UI chrome). */
export const TAXONOMY_COLORS = [
  "#00A76F",
  "#007867",
  "#00B8D9",
  "#006C9C",
  "#FFAB00",
  "#8E33FF",
  "#FF5630",
  "#919EAB",
] as const

// TODO(assumption): tag colors are not in the shared mock yet; the first eight match the design.
const TAG_COLORS: Record<string, string> = {
  typescript: "#006C9C",
  react: "#00B8D9",
  hooks: "#00A76F",
  performance: "#FFAB00",
  api: "#FFAB00",
  css: "#8E33FF",
  i18n: "#00A76F",
  testing: "#FF5630",
}

const colorFor = (name: string, index: number) =>
  TAG_COLORS[name] ?? TAXONOMY_COLORS[index % TAXONOMY_COLORS.length]

// TODO(assumption): in-memory stores until the taxonomy endpoints exist.
let categories: ICategory[] = structuredClone(MOCK_CATEGORIES)
let tags: ITaxonomyTag[] = MOCK_TAGS.map((tag, index) => ({
  ...tag,
  color: colorFor(tag.name, index),
}))
let collections: ICollection[] = structuredClone(MOCK_COLLECTIONS)

const notFound = () => mockError("Not found", 404)

export const TaxonomyService = {
  // Categories
  GetListCategory: () => mockResponse(categories),
  CreateCategory: (payload: TCategoryPayload) => {
    if (categories.some((item) => item.slug === payload.slug)) {
      return mockError("Slug already exists", 409)
    }
    const created: ICategory = { ...payload, id: newId("c"), resourceCount: 0 }
    categories = [...categories, created]
    return mockResponse(created)
  },
  UpdateCategory: (id: string, payload: TCategoryPayload) => {
    const current = categories.find((item) => item.id === id)
    if (!current) return notFound()
    if (
      categories.some((item) => item.id !== id && item.slug === payload.slug)
    ) {
      return mockError("Slug already exists", 409)
    }
    const updated = { ...current, ...payload }
    categories = categories.map((item) => (item.id === id ? updated : item))
    return mockResponse(updated)
  },
  DeleteCategory: (id: string) => {
    categories = categories.filter((item) => item.id !== id)
    return mockResponse({ id })
  },
  /** Persists a new order: `ids` lists every category id. */
  ReorderCategory: (ids: string[]) => {
    const byId = new Map(categories.map((item) => [item.id, item]))
    categories = ids.flatMap((id) => byId.get(id) ?? [])
    return mockResponse(categories, 150)
  },

  // Tags
  GetListTag: () => mockResponse(tags),
  CreateTag: (payload: TTagPayload) => {
    if (tags.some((item) => item.name === payload.name)) {
      return mockError("Tag already exists", 409)
    }
    const created: ITaxonomyTag = {
      ...payload,
      id: newId("t"),
      resourceCount: 0,
    }
    tags = [...tags, created]
    return mockResponse(created)
  },
  UpdateTag: (id: string, payload: TTagPayload) => {
    const current = tags.find((item) => item.id === id)
    if (!current) return notFound()
    if (tags.some((item) => item.id !== id && item.name === payload.name)) {
      return mockError("Tag already exists", 409)
    }
    const updated = { ...current, ...payload }
    tags = tags.map((item) => (item.id === id ? updated : item))
    return mockResponse(updated)
  },
  DeleteTag: (id: string) => {
    tags = tags.filter((item) => item.id !== id)
    return mockResponse({ id })
  },

  // Collections
  GetListCollection: () => mockResponse(collections),
  CreateCollection: (payload: TCollectionPayload) => {
    const created: ICollection = {
      ...payload,
      id: newId("col"),
      resourceCount: 0,
    }
    collections = [...collections, created]
    return mockResponse(created)
  },
  UpdateCollection: (id: string, payload: TCollectionPayload) => {
    const current = collections.find((item) => item.id === id)
    if (!current) return notFound()
    const updated = { ...current, ...payload }
    collections = collections.map((item) => (item.id === id ? updated : item))
    return mockResponse(updated)
  },
  DeleteCollection: (id: string) => {
    collections = collections.filter((item) => item.id !== id)
    return mockResponse({ id })
  },
}
