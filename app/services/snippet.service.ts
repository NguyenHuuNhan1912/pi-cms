import axiosClient from "~/configs/axios.config"
import { commonHelper } from "~/helpers/common.helper"
import errorHelper from "~/helpers/error.helper"
import { isCodeTheme } from "~/lib/shiki"
import { supabaseHelper } from "~/helpers/supabase.helper"
import { SupabaseService } from "~/services/supabase.service"
import { API_SUPABASE, SUPABASE_TABLE } from "~/shared/constants/api.constant"
import { DEFAULT_PAGE_SIZE } from "~/shared/constants/common.constant"
import { EErrorCode } from "~/shared/enums/common.enum"
import type { IApiPagination } from "~/shared/models/common.model"
import type {
  ISnippet,
  ISnippetParams,
  ISnippetRow,
  TSnippetPayload,
} from "~/shared/models/snippet.model"
import type { ITagRow } from "~/shared/models/taxonomy.model"

const { filter, order } = supabaseHelper
const TABLE = SUPABASE_TABLE
const url = API_SUPABASE.TABLE

/** Every read embeds the tag names through `snippet_tags`. */
const SNIPPET_SELECT = "*,snippet_tags(tags(name))"
const SINGLE_OBJECT = { Accept: "application/vnd.pgrst.object+json" }
const RETURN_ROWS = { Prefer: "return=representation" }
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** List `sortBy` → column (newest first unless `sortDirection` says asc). */
const SORT_COLUMN: Record<string, string> = {
  updatedAt: "updated_at",
  createdAt: "created_at",
  name: "title",
  copies: "copy_count",
}

// ── Row ↔ screen model ──

const toSnippet = (row: ISnippetRow): ISnippet => ({
  id: row.id,
  slug: row.slug,
  name: row.title,
  description: row.description ?? "",
  language: row.language,
  categoryId: row.categoryId,
  tags: (row.snippetTags ?? []).flatMap((link) =>
    link.tags?.name ? [link.tags.name] : []
  ),
  fileName: row.fileName ?? "",
  code: row.code,
  usage: row.usageExample ?? "",
  notes: (row.notes ?? "")
    .split("\n")
    .map((note) => note.trim())
    .filter(Boolean),
  // Unknown ids (e.g. a theme this version dropped) fall back to the setting
  theme: row.theme && isCodeTheme(row.theme) ? row.theme : null,
  isFavorite: row.isFavorite ?? false,
  copies: row.copyCount ?? 0,
  createdBy: row.createdBy ?? null,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
})

/** Only the fields present in `payload` (a partial update leaves the rest). */
const toRow = (payload: Partial<TSnippetPayload>) => {
  const row: Partial<Omit<ISnippetRow, "snippetTags">> = {}
  if (payload.name !== undefined) row.title = payload.name.trim()
  if (payload.slug !== undefined) row.slug = payload.slug.trim()
  if (payload.description !== undefined)
    row.description = payload.description.trim() || null
  if (payload.language !== undefined) row.language = payload.language
  if (payload.categoryId !== undefined) row.categoryId = payload.categoryId
  if (payload.fileName !== undefined)
    row.fileName = payload.fileName.trim() || null
  if (payload.code !== undefined) row.code = payload.code
  if (payload.usage !== undefined) row.usageExample = payload.usage || null
  if (payload.notes !== undefined)
    row.notes = payload.notes.join("\n").trim() || null
  if (payload.theme !== undefined) row.theme = payload.theme
  return row
}

// ── Tags (`tags` + `snippet_tags`) ──

/** Ids of the tags with these names; creates the missing ones (by slug). */
const resolveTagIds = async (names: string[]) => {
  const bySlug = new Map(
    names
      .map((name) => name.trim().replace(/^#/, ""))
      .filter(Boolean)
      .map((name) => [commonHelper.slugify(name), name] as const)
  )
  if (bySlug.size === 0) return []
  const existing = (await axiosClient.get(url(TABLE.TAGS), {
    params: { select: "id,slug", slug: filter.in([...bySlug.keys()]) },
  })) as Pick<ITagRow, "id" | "slug">[]
  const known = new Set(existing.map((tag) => tag.slug))
  const missing = [...bySlug].filter(([slug]) => !known.has(slug))
  const created = missing.length
    ? ((await axiosClient.post(
        url(TABLE.TAGS),
        missing.map(([slug, name]) => ({ name, slug })),
        { headers: RETURN_ROWS }
      )) as Pick<ITagRow, "id">[])
    : []
  return [...existing, ...created].map((tag) => tag.id)
}

/** Makes `names` exactly the tags of the snippet. */
const replaceTags = async (snippetId: string, names: string[]) => {
  await axiosClient.delete(url(TABLE.SNIPPET_TAGS), {
    params: { snippetId: filter.eq(snippetId) },
  })
  const tagIds = await resolveTagIds(names)
  if (tagIds.length === 0) return
  await axiosClient.post(
    url(TABLE.SNIPPET_TAGS),
    tagIds.map((tagId) => ({ snippetId, tagId }))
  )
}

/** Snippets carrying every one of the tags (by name). */
const snippetIdsWithTags = async (names: string[]) => {
  const wanted = new Set(names)
  const links = (await axiosClient.get(url(TABLE.SNIPPET_TAGS), {
    params: {
      select: "snippet_id,tags!inner(name)",
      "tags.name": filter.in([...wanted]),
    },
  })) as { snippetId: string }[]
  const hits = new Map<string, number>()
  for (const { snippetId } of links) {
    hits.set(snippetId, (hits.get(snippetId) ?? 0) + 1)
  }
  return [...hits].filter(([, n]) => n >= wanted.size).map(([id]) => id)
}

const countSnippets = async (filters: Record<string, string> = {}) => {
  const { total } = (await axiosClient.get(url(TABLE.SNIPPETS), {
    params: { select: "id", limit: 1, ...filters },
    withCount: true,
  })) as { total: number }
  return total
}

const insertSnippet = async (
  row: Record<string, unknown>,
  tags: string[]
): Promise<ISnippet> => {
  const created = await SupabaseService.create<ISnippetRow>(TABLE.SNIPPETS, row)
  await replaceTags(created.id, tags)
  return { ...toSnippet(created), tags }
}

export const SnippetService = {
  GetListSnippet: async (
    params: ISnippetParams = {}
  ): Promise<IApiPagination<ISnippet>> => {
    const page = params.page ?? 1
    const size = params.size ?? DEFAULT_PAGE_SIZE
    const keyword = params.keyword
      ? supabaseHelper.searchText(params.keyword)
      : ""

    let ids: string[] | undefined
    if (params.tags?.length) {
      ids = await snippetIdsWithTags(params.tags)
      if (ids.length === 0) {
        return supabaseHelper.toPagination([], 0, page, size)
      }
    }

    const column = SORT_COLUMN[params.sortBy ?? "updatedAt"] ?? "updated_at"
    const result = await SupabaseService.list<ISnippetRow>(TABLE.SNIPPETS, {
      page,
      size,
      select: SNIPPET_SELECT,
      // Stable pages: break ties by id
      order: `${order(column, params.sortDirection === "asc")},${order("id")}`,
      filters: {
        language: params.language && filter.eq(params.language),
        categoryId: params.categoryId && filter.eq(params.categoryId),
        isFavorite: params.favoritesOnly ? filter.eq(true) : undefined,
        id: ids && filter.in(ids),
        or: keyword
          ? supabaseHelper.or([
              ["title", filter.ilike(keyword)],
              ["description", filter.ilike(keyword)],
              ["slug", filter.ilike(keyword)],
            ])
          : undefined,
      },
    })
    return { ...result, content: result.content.map(toSnippet) }
  },

  /** Counts for the list tabs: All / Favorites. */
  GetSnippetCounts: async () => {
    const [all, favorites] = await Promise.all([
      countSnippets(),
      countSnippets({ isFavorite: filter.eq(true) }),
    ])
    return { all, favorites }
  },

  /** By id or slug; a missing snippet rejects with `{ status: 404 }`. */
  GetDetailSnippet: async (idOrSlug: string): Promise<ISnippet> => {
    try {
      const row = (await axiosClient.get(url(TABLE.SNIPPETS), {
        params: {
          select: SNIPPET_SELECT,
          [UUID_PATTERN.test(idOrSlug) ? "id" : "slug"]: filter.eq(idOrSlug),
        },
        headers: SINGLE_OBJECT,
      })) as ISnippetRow
      return toSnippet(row)
    } catch (error) {
      if (errorHelper.getCode(error) === EErrorCode.NoRows) {
        throw { status: 404, code: EErrorCode.NoRows }
      }
      throw error
    }
  },

  /** Same category, most copied first. */
  GetRelatedSnippet: async (
    snippet: Pick<ISnippet, "id" | "categoryId">,
    limit = 4
  ): Promise<ISnippet[]> => {
    const rows = (await axiosClient.get(url(TABLE.SNIPPETS), {
      params: {
        select: SNIPPET_SELECT,
        categoryId: filter.eq(snippet.categoryId),
        id: filter.neq(snippet.id),
        order: `${order("copy_count", false)},${order("updated_at", false)}`,
        limit,
      },
    })) as ISnippetRow[]
    return rows.map(toSnippet)
  },

  /** `available` when no other snippet uses the slug (ignoring `excludeId`). */
  CheckSlug: async (slug: string, excludeId?: string) => {
    const rows = (await axiosClient.get(url(TABLE.SNIPPETS), {
      params: {
        select: "id,title",
        slug: filter.eq(slug),
        ...(excludeId && { id: filter.neq(excludeId) }),
        limit: 1,
      },
    })) as Pick<ISnippetRow, "id" | "title">[]
    return { available: rows.length === 0, usedBy: rows[0]?.title ?? null }
  },

  /** `createdBy`: the signed-in user's id (`auth.users.id`). */
  CreateSnippet: (payload: TSnippetPayload, createdBy?: string) =>
    insertSnippet({ ...toRow(payload), createdBy }, payload.tags),

  UpdateSnippet: async (
    id: string,
    payload: Partial<TSnippetPayload>
  ): Promise<ISnippet> => {
    const row = await SupabaseService.update<ISnippetRow>(
      TABLE.SNIPPETS,
      id,
      toRow(payload)
    )
    if (payload.tags) await replaceTags(id, payload.tags)
    return { ...toSnippet(row), tags: payload.tags ?? [] }
  },

  /** A copy with a free slug, owned by `createdBy`. */
  DuplicateSnippet: async (snippet: ISnippet, createdBy?: string) => {
    const suffix = Math.random().toString(36).slice(2, 6)
    return insertSnippet(
      {
        ...toRow(snippet),
        title: `${snippet.name} (copy)`,
        slug: `${snippet.slug}-copy-${suffix}`,
        createdBy,
      },
      snippet.tags
    )
  },

  /** Untags it first (`snippet_tags` has no cascade). */
  DeleteSnippet: async (id: string) => {
    await axiosClient.delete(url(TABLE.SNIPPET_TAGS), {
      params: { snippetId: filter.eq(id) },
    })
    await SupabaseService.remove(TABLE.SNIPPETS, id)
    return { id }
  },

  /** Puts a deleted snippet back with the same id (toast "Undo"). */
  RestoreSnippet: (snippet: ISnippet) =>
    insertSnippet(
      {
        ...toRow(snippet),
        id: snippet.id,
        isFavorite: snippet.isFavorite,
        copyCount: snippet.copies,
        createdBy: snippet.createdBy,
        createdAt: snippet.createdAt,
      },
      snippet.tags
    ),

  ToggleFavorite: async (snippet: Pick<ISnippet, "id" | "isFavorite">) =>
    toSnippet(
      await SupabaseService.update<ISnippetRow>(TABLE.SNIPPETS, snippet.id, {
        isFavorite: !snippet.isFavorite,
      })
    ),

  /**
   * Counts a copy for "Most used".
   * TODO(assumption): read-then-write; an `increment_copy_count` RPC would be
   * atomic and could let read-only users count their copies too.
   */
  TrackCopy: async (snippet: Pick<ISnippet, "id" | "copies">) => {
    await axiosClient.patch(
      url(TABLE.SNIPPETS),
      { copyCount: snippet.copies + 1 },
      { params: { id: filter.eq(snippet.id) } }
    )
    return { id: snippet.id }
  },
}
