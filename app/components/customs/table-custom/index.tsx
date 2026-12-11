import {
  useTable,
  type ColumnDef,
  type OnChangeFn,
  type RowData,
  type RowSelectionState,
  type ColumnVisibilityState,
} from "@tanstack/react-table"
import type { HTMLAttributes, MouseEvent, ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { EmptyState } from "~/components/common/empty-state"
import { Skeleton } from "~/components/ui/skeleton"
import { cn } from "~/lib/utils"
import {
  TABLE_FEATURES,
  type TTableFeatures,
} from "~/shared/constants/table.constant"

/** Clicks on these never trigger `onRowClick`. */
const INTERACTIVE =
  "a,button,input,label,[role=checkbox],[role=menu],[role=menuitem]"

/** True for a click on the row itself, not on a link / button inside it. */
export function isRowClick(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement
  return event.currentTarget.contains(target) && !target.closest(INTERACTIVE)
}

/** Cell padding: `md` for main lists, `sm` for cards and compact tables. */
const CELL_SIZE = {
  sm: "px-4 py-2.5",
  md: "px-3 py-3.5",
} as const

export interface ITableCustomProps<TData extends RowData> {
  columns: ColumnDef<TTableFeatures, TData>[]
  data: TData[]
  getRowId?: (row: TData, index: number) => string
  loading?: boolean
  /** Placeholder rows while loading. */
  skeletonRows?: number
  /** Shown when there is no row; a generic "No data" by default. */
  empty?: ReactNode
  size?: keyof typeof CELL_SIZE
  columnVisibility?: ColumnVisibilityState
  /** Controlled selection, keyed by row id (see `createSelectColumn`). */
  rowSelection?: RowSelectionState
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
  /** Clicking the row (not a link or button in it). */
  onRowClick?: (row: TData) => void
  /** Extra row attributes, e.g. `tabIndex` and `onKeyDown` for shortcuts. */
  getRowProps?: (row: TData) => HTMLAttributes<HTMLTableRowElement>
  getRowClassName?: (row: TData) => string | undefined
  /** Phones (< 640 px) get a stacked list of these instead of the table. */
  renderMobileItem?: (row: TData) => ReactNode
  /** The phone list (`<ul>`), e.g. a top border. */
  mobileClassName?: string
  /** Wrapper of the table (scroll container). */
  className?: string
  /** The `<table>`, e.g. a `min-w-*` so narrow screens scroll. */
  tableClassName?: string
  "aria-label"?: string
}

/**
 * Shared data table: header, loading skeleton, empty state, row click,
 * selection and an optional phone layout. Columns are TanStack column defs
 * (see `~/helpers/columns`); per-column classes go in `meta`.
 */
export function TableCustom<TData extends RowData>({
  columns,
  data,
  getRowId,
  loading,
  skeletonRows = 6,
  empty,
  size = "md",
  columnVisibility,
  rowSelection = {},
  onRowSelectionChange,
  onRowClick,
  getRowProps,
  getRowClassName,
  renderMobileItem,
  mobileClassName,
  className,
  tableClassName,
  "aria-label": ariaLabel,
}: ITableCustomProps<TData>) {
  const { t } = useTranslation()
  const table = useTable({
    features: TABLE_FEATURES,
    data,
    columns,
    getRowId,
    enableRowSelection: Boolean(onRowSelectionChange),
    onRowSelectionChange,
    state: { rowSelection, columnVisibility },
  })

  const rows = table.getRowModel().rows
  const visibleColumns = table.getVisibleLeafColumns()
  const cell = CELL_SIZE[size]
  const emptyContent = empty ?? (
    <EmptyState title={t("empty.noData")} className="py-10" />
  )

  return (
    <>
      <div
        className={cn(
          "overflow-x-auto",
          renderMobileItem && "hidden sm:block",
          className
        )}
      >
        <table
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
          className={cn(
            "w-full border-collapse text-sm leading-5",
            tableClassName
          )}
        >
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="border-b border-border bg-muted"
              >
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={meta?.ariaSort}
                      className={cn(
                        cell,
                        "py-2.5 text-start text-xs leading-4 font-semibold whitespace-nowrap text-muted-foreground",
                        meta?.className,
                        meta?.headerClassName
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: skeletonRows }, (_, index) => (
                <tr
                  key={index}
                  className="border-b border-border last:border-0"
                >
                  {visibleColumns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        cell,
                        "align-middle",
                        column.columnDef.meta?.className
                      )}
                    >
                      {column.columnDef.meta?.skeleton ?? (
                        <Skeleton className="h-4 w-full max-w-32" />
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length}>{emptyContent}</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  aria-selected={
                    onRowSelectionChange ? row.getIsSelected() : undefined
                  }
                  onClick={
                    onRowClick
                      ? (event) => isRowClick(event) && onRowClick(row.original)
                      : undefined
                  }
                  {...getRowProps?.(row.original)}
                  className={cn(
                    "border-b border-border transition-colors last:border-0 hover:bg-muted/50 data-[state=selected]:bg-muted",
                    onRowClick && "cursor-pointer",
                    getRowClassName?.(row.original)
                  )}
                >
                  {row.getVisibleCells().map((rowCell) => {
                    const meta = rowCell.column.columnDef.meta
                    return (
                      <td
                        key={rowCell.id}
                        className={cn(
                          cell,
                          "align-middle",
                          meta?.className,
                          meta?.cellClassName
                        )}
                      >
                        <table.FlexRender cell={rowCell} />
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {renderMobileItem && (
        <ul className={cn("sm:hidden", mobileClassName)}>
          {loading ? (
            Array.from({ length: Math.min(skeletonRows, 4) }, (_, index) => (
              <li
                key={index}
                className="border-b border-border px-4 py-3.5 last:border-0"
              >
                <Skeleton className="h-12 w-full" />
              </li>
            ))
          ) : rows.length === 0 ? (
            <li>{emptyContent}</li>
          ) : (
            rows.map((row) => (
              <li
                key={row.id}
                className="border-b border-border px-4 py-3.5 last:border-0"
              >
                {renderMobileItem(row.original)}
              </li>
            ))
          )}
        </ul>
      )}
    </>
  )
}
