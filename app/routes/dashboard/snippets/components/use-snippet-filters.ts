import { useCallback, useMemo } from "react"
import { useMatches, useNavigate, useSearchParams } from "react-router"

import { DEFAULT_PAGE_SIZE } from "~/shared/constants/common.constant"
import { PATHS } from "~/shared/constants/routes.constant"
import { ECodeLanguage, EResourceStatus } from "~/shared/enums/common.enum"
import type {
  ISnippetParams,
  TSnippetSort,
  TSnippetTab,
} from "~/shared/models/snippet.model"

export const SNIPPET_SORTS: Record<
  TSnippetSort,
  Pick<ISnippetParams, "sortBy" | "sortDirection">
> = {
  updated: { sortBy: "updatedAt", sortDirection: "desc" },
  oldest: { sortBy: "updatedAt", sortDirection: "asc" },
  name: { sortBy: "name", sortDirection: "asc" },
  copies: { sortBy: "copies", sortDirection: "desc" },
  created: { sortBy: "createdAt", sortDirection: "desc" },
}

const DEFAULT_SORT: TSnippetSort = "updated"
const TABS: TSnippetTab[] = ["all", "favorites", "drafts", "archived"]

/** Search-param names. */
const P = {
  TAB: "tab",
  KEYWORD: "q",
  LANGUAGE: "language",
  CATEGORY: "category",
  TAGS: "tags",
  SORT: "sort",
  PAGE: "page",
  SIZE: "size",
} as const

export interface ISnippetFilterPatch {
  keyword?: string
  language?: ECodeLanguage | null
  categoryId?: string | null
  tags?: string[]
  sort?: TSnippetSort
  page?: number
  size?: number
}

const isLanguage = (value: string | null): value is ECodeLanguage =>
  Object.values(ECodeLanguage).includes(value as ECodeLanguage)

/**
 * List state (tab, filters, sort, page) lives in the URL so it survives a
 * reload and can be shared. `/snippets/favorites` is the Favorites tab.
 */
export function useSnippetFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const isFavoritesRoute = useMatches().some(
    (match) => match.id === "snippets-favorites"
  )

  const state = useMemo(() => {
    const tabParam = searchParams.get(P.TAB) as TSnippetTab | null
    const tab: TSnippetTab = isFavoritesRoute
      ? "favorites"
      : tabParam && TABS.includes(tabParam) && tabParam !== "favorites"
        ? tabParam
        : "all"
    const language = searchParams.get(P.LANGUAGE)
    const sortParam = searchParams.get(P.SORT) as TSnippetSort | null
    const page = Number(searchParams.get(P.PAGE)) || 1
    const size = Number(searchParams.get(P.SIZE)) || DEFAULT_PAGE_SIZE
    return {
      tab,
      keyword: searchParams.get(P.KEYWORD) ?? "",
      language: isLanguage(language) ? language : null,
      categoryId: searchParams.get(P.CATEGORY),
      tags: searchParams.get(P.TAGS)?.split(",").filter(Boolean) ?? [],
      sort: sortParam && sortParam in SNIPPET_SORTS ? sortParam : DEFAULT_SORT,
      page: Math.max(page, 1),
      size,
    }
  }, [searchParams, isFavoritesRoute])

  const params: ISnippetParams = useMemo(
    () => ({
      page: state.page,
      size: state.size,
      keyword: state.keyword || undefined,
      language: state.language ?? undefined,
      categoryId: state.categoryId ?? undefined,
      tags: state.tags.length ? state.tags : undefined,
      favoritesOnly: state.tab === "favorites" || undefined,
      status:
        state.tab === "drafts"
          ? EResourceStatus.Draft
          : state.tab === "archived"
            ? EResourceStatus.Archived
            : undefined,
      ...SNIPPET_SORTS[state.sort],
    }),
    [state]
  )

  /** Applies a patch; any filter change resets the page to 1. */
  const setFilters = useCallback(
    (patch: ISnippetFilterPatch, options?: { replace?: boolean }) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          const set = (key: string, value: string | null | undefined) => {
            if (value) next.set(key, value)
            else next.delete(key)
          }
          if ("keyword" in patch) set(P.KEYWORD, patch.keyword?.trim())
          if ("language" in patch) set(P.LANGUAGE, patch.language)
          if ("categoryId" in patch) set(P.CATEGORY, patch.categoryId)
          if ("tags" in patch) set(P.TAGS, patch.tags?.join(","))
          if ("sort" in patch)
            set(P.SORT, patch.sort === DEFAULT_SORT ? null : patch.sort)
          if ("size" in patch)
            set(
              P.SIZE,
              patch.size === DEFAULT_PAGE_SIZE ? null : String(patch.size)
            )
          const page = "page" in patch ? patch.page : 1
          set(P.PAGE, page && page > 1 ? String(page) : null)
          return next
        },
        { replace: options?.replace, preventScrollReset: true }
      )
    },
    [setSearchParams]
  )

  /** Favorites is a route; other tabs are a `tab` param on `/snippets`. */
  const setTab = useCallback(
    (tab: TSnippetTab) => {
      const next = new URLSearchParams(searchParams)
      next.delete(P.PAGE)
      next.delete(P.TAB)
      if (tab !== "all" && tab !== "favorites") next.set(P.TAB, tab)
      const search = next.toString()
      navigate({
        pathname:
          tab === "favorites" ? PATHS.SNIPPET_FAVORITES : PATHS.SNIPPETS,
        search: search ? `?${search}` : "",
      })
    },
    [navigate, searchParams]
  )

  const hasFilters = Boolean(
    state.keyword ||
    state.language ||
    state.categoryId ||
    state.tags.length ||
    state.sort !== DEFAULT_SORT
  )

  const clearFilters = useCallback(
    () =>
      setFilters({
        keyword: "",
        language: null,
        categoryId: null,
        tags: [],
        sort: DEFAULT_SORT,
      }),
    [setFilters]
  )

  return { ...state, params, setFilters, setTab, hasFilters, clearFilters }
}
