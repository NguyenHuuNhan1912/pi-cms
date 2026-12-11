import type { ICategory } from "~/shared/models/taxonomy.model"

/** Filter / select value for "not in any collection". */
export const NO_COLLECTION = "none"

/** Is the category listed under this collection value (`NO_COLLECTION` too)? */
const isIn = (category: ICategory, collectionValue: string) =>
  collectionValue === NO_COLLECTION
    ? category.collectionIds.length === 0
    : category.collectionIds.includes(collectionValue)

/**
 * The collection select value to start a form with: the category's first
 * collection, `NO_COLLECTION` when it has none, `""` when there is no category.
 */
const formValueOf = (category?: ICategory) =>
  category ? (category.collectionIds[0] ?? NO_COLLECTION) : ""

/** Categories offered once a collection is picked in a form. */
const categoriesIn = (categories: ICategory[], collectionValue: string) =>
  collectionValue
    ? categories.filter((category) => isIn(category, collectionValue))
    : []

export const collectionHelper = {
  isIn,
  formValueOf,
  categoriesIn,
}
