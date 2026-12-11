import {
  columnVisibilityFeature,
  metaHelper,
  rowSelectionFeature,
  tableFeatures,
} from "@tanstack/react-table"
import type { AriaAttributes, ReactNode } from "react"

/** Per-column options read by `TableCustom`. */
export interface IColumnMeta {
  /** Applied to both the header and the body cells (e.g. `hidden xl:table-cell`). */
  className?: string
  /** Header cell only. */
  headerClassName?: string
  /** Body cells only. */
  cellClassName?: string
  /** `aria-sort` of a sortable column header. */
  ariaSort?: AriaAttributes["aria-sort"]
  /** Placeholder while loading; a text bar by default. */
  skeleton?: ReactNode
}

export const TABLE_FEATURES = tableFeatures({
  columnVisibilityFeature,
  rowSelectionFeature,
  columnMeta: metaHelper<IColumnMeta>(),
})

export type TTableFeatures = typeof TABLE_FEATURES
