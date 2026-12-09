export interface ICategory {
  id: string
  name: string
  slug: string
  description: string
  /** Color square shown in the category chip. */
  color: string
  resourceCount: number
}

export interface ITag {
  id: string
  /** Without the leading `#`. */
  name: string
  resourceCount: number
}

export interface ICollection {
  id: string
  name: string
  description: string
  memberIds: string[]
  resourceCount: number
}

/** Category form values (`resourceCount` is computed by the API). */
export type TCategoryPayload = Pick<
  ICategory,
  "name" | "slug" | "description" | "color"
>

/** Tag as listed on the taxonomy page, with its dot color. */
export interface ITaxonomyTag extends ITag {
  color: string
}

export type TTagPayload = Pick<ITaxonomyTag, "name" | "color">

export type TCollectionPayload = Pick<
  ICollection,
  "name" | "description" | "memberIds"
>
