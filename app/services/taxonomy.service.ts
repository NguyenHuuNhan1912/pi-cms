import axiosClient from "~/configs/axios.config"
import { commonHelper } from "~/helpers/common.helper"
import { supabaseHelper } from "~/helpers/supabase.helper"
import { SupabaseService } from "~/services/supabase.service"
import { API_SUPABASE, SUPABASE_TABLE } from "~/shared/constants/api.constant"
import type {
  ICategory,
  ICategoryRow,
  ICollection,
  ICollectionRow,
  ITagRow,
  ITaxonomyTag,
  TCategoryPayload,
  TCollectionPayload,
  TTagPayload,
} from "~/shared/models/taxonomy.model"

const { filter, order } = supabaseHelper
const TABLE = SUPABASE_TABLE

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

/** Errors raised here (not by PostgREST); read them with `errorHelper.getCode`. */
export const TAXONOMY_ERROR = {
  /** The category still has snippets (`snippets.category_id` is required). */
  CATEGORY_IN_USE: "CATEGORY_IN_USE",
} as const

// ── Row → screen model ──

const countOf = (embed?: { count: number }[]) => embed?.[0]?.count ?? 0

const toCategory = (row: ICategoryRow): ICategory => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  description: row.description ?? "",
  color: row.color || TAXONOMY_COLORS[TAXONOMY_COLORS.length - 1],
  collectionIds: (row.collectionCategories ?? []).map(
    (link) => link.collectionId
  ),
  resourceCount: countOf(row.snippets),
})

const toTag = (row: ITagRow, index = 0): ITaxonomyTag => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  // Tags created elsewhere may have no color: spread the palette
  color: row.color || TAXONOMY_COLORS[index % TAXONOMY_COLORS.length],
  resourceCount: countOf(row.snippetTags),
})

const toCollection = (row: ICollectionRow): ICollection => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  description: row.description ?? "",
  categoryIds: (row.collectionCategories ?? []).map((link) => link.categoryId),
  resourceCount: (row.collectionCategories ?? []).reduce(
    (total, link) => total + countOf(link.categories?.snippets),
    0
  ),
})

// ── Requests ──

/** Every row of a (short) taxonomy table; no paging. */
const getAll = <TRow>(table: string, params: Record<string, string>) =>
  axiosClient.get(API_SUPABASE.TABLE(table), { params }) as Promise<TRow[]>

/** Snippets in a category (count only). */
const countSnippetsIn = async (categoryId: string) => {
  const { total } = (await axiosClient.get(API_SUPABASE.TABLE(TABLE.SNIPPETS), {
    params: { select: "id", categoryId: filter.eq(categoryId), limit: 1 },
    withCount: true,
  })) as { total: number }
  return total
}

type TLink = { collectionId: string; categoryId: string }

/** Adds collection ↔ category links; ones that already exist are skipped. */
const addLinks = async (links: TLink[]) => {
  if (links.length === 0) return
  await axiosClient.post(
    API_SUPABASE.TABLE(TABLE.COLLECTION_CATEGORIES),
    links,
    {
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    }
  )
}

/** Removes the links matching `params` (PostgREST filters). */
const removeLinks = (params: Record<string, string>) =>
  axiosClient.delete(API_SUPABASE.TABLE(TABLE.COLLECTION_CATEGORIES), {
    params,
  })

/** Makes `categoryIds` exactly the categories of a collection. */
const setCategoriesOf = async (collectionId: string, categoryIds: string[]) => {
  await removeLinks({
    collectionId: filter.eq(collectionId),
    ...(categoryIds.length > 0 && { categoryId: filter.notIn(categoryIds) }),
  })
  await addLinks(
    categoryIds.map((categoryId) => ({ collectionId, categoryId }))
  )
}

/** Makes `collectionIds` exactly the collections of a category. */
const setCollectionsOf = async (
  categoryId: string,
  collectionIds: string[]
) => {
  await removeLinks({
    categoryId: filter.eq(categoryId),
    ...(collectionIds.length > 0 && {
      collectionId: filter.notIn(collectionIds),
    }),
  })
  await addLinks(
    collectionIds.map((collectionId) => ({ collectionId, categoryId }))
  )
}

export const TaxonomyService = {
  // Categories
  GetListCategory: async (): Promise<ICategory[]> => {
    const rows = await getAll<ICategoryRow>(TABLE.CATEGORIES, {
      select: "*,snippets(count),collection_categories(collection_id)",
      order: order("name"),
    })
    return rows.map(toCategory)
  },
  CreateCategory: async ({
    collectionIds,
    ...payload
  }: TCategoryPayload): Promise<ICategory> => {
    const row = await SupabaseService.create<ICategoryRow>(
      TABLE.CATEGORIES,
      payload
    )
    await setCollectionsOf(row.id, collectionIds)
    return { ...toCategory(row), collectionIds }
  },
  UpdateCategory: async (
    id: string,
    { collectionIds, ...payload }: TCategoryPayload
  ): Promise<ICategory> => {
    const row = await SupabaseService.update<ICategoryRow>(
      TABLE.CATEGORIES,
      id,
      payload
    )
    await setCollectionsOf(id, collectionIds)
    return { ...toCategory(row), collectionIds }
  },
  /** Refused while snippets still use it (`snippets.category_id` is required). */
  DeleteCategory: async (id: string) => {
    const count = await countSnippetsIn(id)
    if (count > 0) throw { code: TAXONOMY_ERROR.CATEGORY_IN_USE, count }
    await removeLinks({ categoryId: filter.eq(id) })
    await SupabaseService.remove(TABLE.CATEGORIES, id)
    return { id }
  },

  // Tags
  GetListTag: async (): Promise<ITaxonomyTag[]> => {
    const rows = await getAll<ITagRow>(TABLE.TAGS, {
      select: "*,snippet_tags(count)",
      order: order("name"),
    })
    return rows.map(toTag)
  },
  CreateTag: async (payload: TTagPayload): Promise<ITaxonomyTag> =>
    toTag(
      await SupabaseService.create<ITagRow>(TABLE.TAGS, {
        ...payload,
        slug: commonHelper.slugify(payload.name),
      })
    ),
  UpdateTag: async (id: string, payload: TTagPayload): Promise<ITaxonomyTag> =>
    toTag(
      await SupabaseService.update<ITagRow>(TABLE.TAGS, id, {
        ...payload,
        slug: commonHelper.slugify(payload.name),
      })
    ),
  /** Untags its snippets first (`snippet_tags` has no cascade). */
  DeleteTag: async (id: string) => {
    await axiosClient.delete(API_SUPABASE.TABLE(TABLE.SNIPPET_TAGS), {
      params: { tagId: filter.eq(id) },
    })
    await SupabaseService.remove(TABLE.TAGS, id)
    return { id }
  },

  // Collections
  GetListCollection: async (): Promise<ICollection[]> => {
    const rows = await getAll<ICollectionRow>(TABLE.COLLECTIONS, {
      select:
        "*,collection_categories(category_id,categories(snippets(count)))",
      order: order("name"),
    })
    return rows.map(toCollection)
  },
  CreateCollection: async ({
    categoryIds,
    ...payload
  }: TCollectionPayload): Promise<ICollection> => {
    const row = await SupabaseService.create<ICollectionRow>(
      TABLE.COLLECTIONS,
      payload
    )
    await setCategoriesOf(row.id, categoryIds)
    return { ...toCollection(row), categoryIds }
  },
  UpdateCollection: async (
    id: string,
    { categoryIds, ...payload }: TCollectionPayload
  ): Promise<ICollection> => {
    const row = await SupabaseService.update<ICollectionRow>(
      TABLE.COLLECTIONS,
      id,
      payload
    )
    await setCategoriesOf(id, categoryIds)
    return { ...toCollection(row), categoryIds }
  },
  /** Takes a category out of one collection (it stays in the others). */
  RemoveCategoryFromCollection: (collectionId: string, categoryId: string) =>
    removeLinks({
      collectionId: filter.eq(collectionId),
      categoryId: filter.eq(categoryId),
    }),
  /** Its categories (and their snippets) are kept, only the links go. */
  DeleteCollection: async (id: string) => {
    await removeLinks({ collectionId: filter.eq(id) })
    await SupabaseService.remove(TABLE.COLLECTIONS, id)
    return { id }
  },
}
