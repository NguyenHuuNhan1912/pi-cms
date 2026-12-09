import type { ECodeLanguage } from "~/shared/enums/common.enum"
import type { IBasePagination } from "~/shared/models/common.model"

/** Helper categories (String, Number…) are specific to this library. */
export interface IHelperCategory {
  id: string
  name: string
  /** Color square in the filter list and chips. */
  color: string
}

export interface IHelper {
  id: string
  slug: string
  /** Function name, e.g. `formatCurrency`. */
  name: string
  language: ECodeLanguage
  categoryId: string
  description: string
  /** Everything after the name, e.g. `(value: number) => string`. */
  signature: string
  /** e.g. `utils/formatCurrency.ts` */
  fileName: string
  code: string
  /** Tag names without `#`. */
  tags: string[]
  copies: number
  authorId: string
  createdAt: string
  updatedAt: string
}

export type THelperSort = "copies" | "updatedAt" | "name"

export interface IHelperParams extends IBasePagination {
  keyword?: string
  categoryId?: string
  /** Empty or missing = every language. */
  languages?: ECodeLanguage[]
  sortBy?: THelperSort
}

export interface IHelperCounts {
  all: number
  /** Keyed by category id. */
  byCategory: Record<string, number>
}

export type THelperPayload = Pick<
  IHelper,
  | "name"
  | "language"
  | "categoryId"
  | "description"
  | "signature"
  | "fileName"
  | "code"
  | "tags"
>
