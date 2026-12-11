// ── Rows as the API returns them (camelCased by the axios interceptor) ──

/** Embedded `table(count)` aggregate: `[{ count: 3 }]`. */
type TCountEmbed = { count: number }[]

export interface ICollectionRow {
  id: string
  name: string
  slug: string
  description: string | null
  createdAt: string
  updatedAt: string
  /** Links to its categories, each with its snippet count. */
  collectionCategories?: {
    categoryId: string
    categories: { snippets?: TCountEmbed } | null
  }[]
}

export interface ICategoryRow {
  id: string
  name: string
  slug: string
  description: string | null
  color: string | null
  createdAt: string
  updatedAt: string
  snippets?: TCountEmbed
  collectionCategories?: { collectionId: string }[]
}

export interface ITagRow {
  id: string
  name: string
  slug: string
  color: string | null
  createdAt: string
  snippetTags?: TCountEmbed
}

// ── What the screens use ──

export interface ICategory {
  id: string
  name: string
  slug: string
  description: string
  /** Color square shown in the category chip. */
  color: string
  /** Collections listing this category: none, one or several. */
  collectionIds: string[]
  /** Snippets in this category. */
  resourceCount: number
}

export interface ITag {
  id: string
  /** Without the leading `#`. */
  name: string
  slug: string
  /** Snippets carrying this tag. */
  resourceCount: number
}

/**
 * Collection → categories → snippets. Many-to-many: a category may be in
 * several collections or none (`collection_categories`).
 */
export interface ICollection {
  id: string
  name: string
  slug: string
  description: string
  /** Its categories, by name. */
  categoryIds: string[]
  /** Sum of the snippets of its categories. */
  resourceCount: number
}

/** Category form values (`resourceCount` is computed); collections optional. */
export type TCategoryPayload = Pick<
  ICategory,
  "name" | "slug" | "description" | "color" | "collectionIds"
>

/** Tag as listed on the taxonomy page, with its dot color. */
export interface ITaxonomyTag extends ITag {
  color: string
}

/** The slug is derived from the name. */
export type TTagPayload = Pick<ITaxonomyTag, "name" | "color">

/** Collection form values; `categoryIds` is optional (any category). */
export type TCollectionPayload = Pick<
  ICollection,
  "name" | "slug" | "description" | "categoryIds"
>
