import type { ECodeLanguage, EFramework } from "~/shared/enums/common.enum"
import type { IBasePagination } from "~/shared/models/common.model"

/** Which live preview the card renders with our real `~/components/ui/*`. */
export type TComponentPreview =
  | "button"
  | "input"
  | "modal"
  | "data-table"
  | "select"
  | "form-field"
  | "pagination"
  | "badge"
  | "tabs"
  | "switch"
  | "checkbox"
  | "avatar"
  | "progress"
  | "tooltip"
  /** Placeholder for components added without a built-in preview. */
  | "custom"

export type TComponentStability = "STABLE" | "BETA" | "DEPRECATED"

export interface IComponentProp {
  name: string
  type: string
  defaultValue?: string
  required?: boolean
  description: string
}

export interface IBaseComponent {
  id: string
  slug: string
  name: string
  framework: EFramework
  description: string
  preview: TComponentPreview
  /** e.g. `components/ui/button.tsx` */
  filePath: string
  language: ECodeLanguage
  code: string
  props: IComponentProp[]
  /** Semver-ish label, e.g. `2.1`. */
  version: string
  stability: TComponentStability
  authorId: string
  copies: number
  createdAt: string
  updatedAt: string
}

export type TComponentSort = "featured" | "copies" | "updatedAt" | "name"

export interface IComponentParams extends IBasePagination {
  keyword?: string
  framework?: EFramework
  /** `featured` keeps the curated order. */
  sortBy?: TComponentSort
}

export type TComponentCounts = Record<"all" | EFramework, number>

export type TComponentPayload = Pick<
  IBaseComponent,
  "name" | "framework" | "description" | "filePath" | "code"
>
