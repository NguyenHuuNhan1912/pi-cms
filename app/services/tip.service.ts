import { commonHelper } from "~/helpers/common.helper"
import {
  mockError,
  mockResponse,
  newId,
  paginate,
} from "~/services/mock.helper"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import {
  MOCK_TIP_CATEGORIES,
  MOCK_TIPS,
} from "~/shared/constants/mock-tip.constant"
import { EResourceStatus } from "~/shared/enums/common.enum"
import type {
  ITip,
  ITipParams,
  TTipCounts,
  TTipPayload,
  TTipVote,
} from "~/shared/models/tip.model"

export const TIP_PAGE_SIZE = 7

// TODO(assumption): in-memory store until API_TIP endpoints exist.
let store: ITip[] = structuredClone(MOCK_TIPS)

const find = (idOrSlug: string) =>
  store.find((item) => item.id === idOrSlug || item.slug === idOrSlug)

function filterBase(params: Pick<ITipParams, "keyword" | "categoryId">) {
  const keyword = params.keyword?.trim().toLowerCase()
  return store.filter((item) => {
    if (params.categoryId && item.categoryId !== params.categoryId) return false
    if (keyword) {
      const haystack =
        `${item.title} ${item.summary} ${item.tags.join(" ")}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }
    return true
  })
}

const byUpdated = (a: ITip, b: ITip) => b.updatedAt.localeCompare(a.updatedAt)

export const TipService = {
  GetListTip: (params: ITipParams = {}) => {
    const items = filterBase(params)
      .filter((item) => !params.status || item.status === params.status)
      .sort(byUpdated)
    return mockResponse(
      paginate(items, params.page, params.size ?? TIP_PAGE_SIZE)
    )
  },

  /** Counts for the status tabs, honoring keyword + category. */
  GetTipCounts: (params: Pick<ITipParams, "keyword" | "categoryId">) => {
    const items = filterBase(params)
    const counts: TTipCounts = {
      all: items.length,
      [EResourceStatus.Published]: 0,
      [EResourceStatus.InReview]: 0,
      [EResourceStatus.Draft]: 0,
      [EResourceStatus.Archived]: 0,
    }
    items.forEach((item) => counts[item.status]++)
    return mockResponse(counts)
  },

  GetTipCategories: () => mockResponse(MOCK_TIP_CATEGORIES, 0),

  /** "Featured this week": the flagged article, else the most read one. */
  GetFeaturedTip: () => {
    const published = store.filter(
      (item) => item.status === EResourceStatus.Published
    )
    const featured =
      published.find((item) => item.featured) ??
      [...published].sort((a, b) => b.readers - a.readers)[0]
    return mockResponse(featured ?? null)
  },

  GetDetailTip: (idOrSlug: string) => {
    const item = find(idOrSlug)
    return item ? mockResponse(item) : mockError("Tip not found", 404)
  },

  /** Most recent other tips that readers can open (no drafts or archived). */
  GetMoreTips: (id: string, limit = 3) =>
    mockResponse(
      store
        .filter(
          (item) =>
            item.id !== id &&
            item.status !== EResourceStatus.Draft &&
            item.status !== EResourceStatus.Archived
        )
        .sort(byUpdated)
        .slice(0, limit)
    ),

  CreateTip: (payload: TTipPayload) => {
    const now = new Date().toISOString()
    const item: ITip = {
      ...payload,
      id: newId("tip"),
      slug: commonHelper.slugify(payload.title),
      authorId: MOCK_CURRENT_USER.id,
      featured: false,
      readers: 0,
      helpfulYes: 0,
      helpfulNo: 0,
      myVote: null,
      // TODO(assumption): the block editor is not designed yet; new tips start with only the lead.
      body: [],
      createdAt: now,
      updatedAt: now,
    }
    store = [item, ...store]
    return mockResponse(item, 400)
  },

  UpdateTip: (id: string, payload: TTipPayload) => {
    const current = find(id)
    if (!current) return mockError("Tip not found", 404)
    const updated: ITip = {
      ...current,
      ...payload,
      updatedAt: new Date().toISOString(),
    }
    store = store.map((item) => (item.id === current.id ? updated : item))
    return mockResponse(updated, 400)
  },

  DeleteTip: (id: string) => {
    if (!find(id)) return mockError("Tip not found", 404)
    store = store.filter((item) => item.id !== id)
    return mockResponse({ id })
  },

  /** Toggles the signed-in user's vote; voting again on the same answer clears it. */
  VoteTip: (id: string, vote: TTipVote) => {
    const current = find(id)
    if (!current) return mockError("Tip not found", 404)
    const next = current.myVote === vote ? null : vote
    const updated: ITip = {
      ...current,
      myVote: next,
      helpfulYes:
        current.helpfulYes -
        (current.myVote === "yes" ? 1 : 0) +
        (next === "yes" ? 1 : 0),
      helpfulNo:
        current.helpfulNo -
        (current.myVote === "no" ? 1 : 0) +
        (next === "no" ? 1 : 0),
    }
    store = store.map((item) => (item.id === current.id ? updated : item))
    return mockResponse(updated, 150)
  },
}
