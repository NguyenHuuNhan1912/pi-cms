import { mockResponse, newId, paginate } from "~/services/mock.helper"
import { DEFAULT_PAGE_SIZE } from "~/shared/constants/common.constant"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import {
  MOCK_HELPER_CATEGORIES,
  MOCK_HELPERS,
} from "~/shared/constants/mock-helper.constant"
import type {
  IHelper,
  IHelperCounts,
  IHelperParams,
  THelperPayload,
} from "~/shared/models/helper.model"

// TODO(assumption): in-memory store until API_HELPER endpoints exist.
let store: IHelper[] = structuredClone(MOCK_HELPERS)

/** Keyword + language filter; the category is applied separately for the counts. */
function filterBase(params: IHelperParams) {
  const keyword = params.keyword?.trim().toLowerCase()
  return store.filter((item) => {
    if (params.languages?.length && !params.languages.includes(item.language))
      return false
    if (keyword) {
      const haystack =
        `${item.name} ${item.signature} ${item.description} ${item.tags.join(" ")}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }
    return true
  })
}

function sortHelpers(items: IHelper[], sortBy: IHelperParams["sortBy"]) {
  return [...items].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name)
    if (sortBy === "updatedAt") return b.updatedAt.localeCompare(a.updatedAt)
    return b.copies - a.copies
  })
}

export const HelperService = {
  GetListHelper: (params: IHelperParams = {}) => {
    const items = filterBase(params).filter(
      (item) => !params.categoryId || item.categoryId === params.categoryId
    )
    return mockResponse(
      paginate(
        sortHelpers(items, params.sortBy),
        params.page,
        params.size ?? DEFAULT_PAGE_SIZE
      )
    )
  },

  /** Category counts for the filter column, honoring keyword + languages. */
  GetHelperCounts: (params: Pick<IHelperParams, "keyword" | "languages">) => {
    const items = filterBase(params)
    const byCategory = Object.fromEntries(
      MOCK_HELPER_CATEGORIES.map((category) => [
        category.id,
        items.filter((item) => item.categoryId === category.id).length,
      ])
    )
    return mockResponse<IHelperCounts>({ all: items.length, byCategory })
  },

  GetHelperCategories: () => mockResponse(MOCK_HELPER_CATEGORIES, 0),

  CreateHelper: (payload: THelperPayload) => {
    const now = new Date().toISOString()
    const item: IHelper = {
      ...payload,
      id: newId("h"),
      slug: payload.name.toLowerCase(),
      copies: 0,
      authorId: MOCK_CURRENT_USER.id,
      createdAt: now,
      updatedAt: now,
    }
    store = [item, ...store]
    return mockResponse(item, 400)
  },

  TrackCopy: (id: string) => {
    store = store.map((item) =>
      item.id === id ? { ...item, copies: item.copies + 1 } : item
    )
    return mockResponse({ id }, 100)
  },
}
