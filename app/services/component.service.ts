import { commonHelper } from "~/helpers/common.helper"
import {
  mockError,
  mockResponse,
  newId,
  paginate,
} from "~/services/mock.helper"
import { DEFAULT_PAGE_SIZE } from "~/shared/constants/common.constant"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import { MOCK_COMPONENTS } from "~/shared/constants/mock-component.constant"
import { ECodeLanguage, EFramework } from "~/shared/enums/common.enum"
import type {
  IBaseComponent,
  IComponentParams,
  TComponentCounts,
  TComponentPayload,
} from "~/shared/models/component.model"

// TODO(assumption): in-memory store until API_COMPONENT endpoints exist.
let store: IBaseComponent[] = structuredClone(MOCK_COMPONENTS)

const find = (idOrSlug: string) =>
  store.find((item) => item.id === idOrSlug || item.slug === idOrSlug)

const LANGUAGE_BY_FRAMEWORK: Record<EFramework, ECodeLanguage> = {
  [EFramework.React]: ECodeLanguage.Tsx,
  [EFramework.Angular]: ECodeLanguage.Angular,
  [EFramework.Vue]: ECodeLanguage.Vue,
}

function filterComponents(params: IComponentParams) {
  const keyword = params.keyword?.trim().toLowerCase()
  const items = store.filter((item) => {
    if (params.framework && item.framework !== params.framework) return false
    if (keyword) {
      const haystack =
        `${item.name} ${item.description} ${item.filePath}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }
    return true
  })
  switch (params.sortBy) {
    case "copies":
      return [...items].sort((a, b) => b.copies - a.copies)
    case "updatedAt":
      return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    case "name":
      return [...items].sort((a, b) => a.name.localeCompare(b.name))
    default:
      return items
  }
}

export const ComponentService = {
  GetListComponent: (params: IComponentParams = {}) =>
    mockResponse(
      paginate(
        filterComponents(params),
        params.page,
        params.size ?? DEFAULT_PAGE_SIZE
      )
    ),

  /** Counts for the framework tabs, after the keyword filter. */
  GetComponentCounts: (keyword?: string) => {
    const items = filterComponents({ keyword })
    const counts: TComponentCounts = {
      all: items.length,
      [EFramework.React]: 0,
      [EFramework.Angular]: 0,
      [EFramework.Vue]: 0,
    }
    items.forEach((item) => counts[item.framework]++)
    return mockResponse(counts)
  },

  GetDetailComponent: (idOrSlug: string) => {
    const item = find(idOrSlug)
    return item ? mockResponse(item) : mockError("Component not found", 404)
  },

  CreateComponent: (payload: TComponentPayload) => {
    const now = new Date().toISOString()
    const item: IBaseComponent = {
      ...payload,
      id: newId("cmp"),
      slug: commonHelper.slugify(payload.name),
      // TODO(assumption): new components get a placeholder preview until custom previews exist.
      preview: "custom",
      language: LANGUAGE_BY_FRAMEWORK[payload.framework],
      props: [],
      version: "0.1",
      stability: "BETA",
      authorId: MOCK_CURRENT_USER.id,
      copies: 0,
      createdAt: now,
      updatedAt: now,
    }
    store = [item, ...store]
    return mockResponse(item, 400)
  },

  UpdateComponent: (id: string, payload: TComponentPayload) => {
    const current = find(id)
    if (!current) return mockError("Component not found", 404)
    const updated: IBaseComponent = {
      ...current,
      ...payload,
      language: LANGUAGE_BY_FRAMEWORK[payload.framework],
      updatedAt: new Date().toISOString(),
    }
    store = store.map((item) => (item.id === id ? updated : item))
    return mockResponse(updated, 400)
  },

  DeleteComponent: (id: string) => {
    const current = find(id)
    if (!current) return mockError("Component not found", 404)
    store = store.filter((item) => item.id !== id)
    return mockResponse({ id })
  },

  TrackCopy: (id: string) => {
    store = store.map((item) =>
      item.id === id ? { ...item, copies: item.copies + 1 } : item
    )
    return mockResponse({ id }, 100)
  },
}
