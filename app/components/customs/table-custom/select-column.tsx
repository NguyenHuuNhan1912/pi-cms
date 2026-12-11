import type { ColumnDef, RowData } from "@tanstack/react-table"

import { Checkbox } from "~/components/ui/checkbox"
import type { TTableFeatures } from "~/shared/constants/table.constant"

interface ISelectColumnLabels<TData> {
  /** Header checkbox, e.g. "Select all". */
  all: string
  /** Row checkbox, e.g. "Select useDebounce". */
  row: (row: TData) => string
}

/**
 * Checkbox column for `TableCustom` with `rowSelection`. The header toggles
 * the rows on screen only: rows picked on other pages stay picked.
 */
export function createSelectColumn<TData extends RowData>(
  labels: ISelectColumnLabels<TData>
): ColumnDef<TTableFeatures, TData> {
  return {
    id: "select",
    meta: { className: "w-10 pe-0" },
    header: ({ table }) => {
      const rows = table.getRowModel().rows
      const selected = rows.filter((row) => row.getIsSelected()).length
      const all = rows.length > 0 && selected === rows.length
      return (
        <Checkbox
          checked={all}
          indeterminate={selected > 0 && !all}
          disabled={!rows.length}
          onCheckedChange={() =>
            rows.forEach((row) => row.toggleSelected(!all))
          }
          aria-label={labels.all}
        />
      )
    },
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(checked) => row.toggleSelected(checked)}
        aria-label={labels.row(row.original)}
      />
    ),
  }
}
