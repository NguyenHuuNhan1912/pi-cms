import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { TableCustom } from "~/components/customs/table-custom"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { useSnippetAuthor } from "~/hooks/use-snippet-author"
import type { ISnippet, TSnippetSort } from "~/shared/models/snippet.model"

import { handleSnippetShortcut } from "./snippet-actions-menu"
import { getSnippetColumns } from "./snippet-columns"
import type { ISnippetActions } from "./use-snippet-actions"

interface ISnippetTableProps {
  items: ISnippet[]
  loading?: boolean
  pageSize: number
  selected: RowSelectionState
  onSelectedChange: OnChangeFn<RowSelectionState>
  sort: TSnippetSort
  onSortChange: (sort: TSnippetSort) => void
  actions: ISnippetActions
  empty?: ReactNode
}

/** Snippet list (≥ 640 px): row click opens, keyboard shortcuts on focus. */
export function SnippetTable({
  items,
  loading,
  pageSize,
  selected,
  onSelectedChange,
  sort,
  onSortChange,
  actions,
  empty,
}: ISnippetTableProps) {
  const { t, i18n } = useTranslation("snippets")
  const { getCategory } = useLookups()
  const getAuthor = useSnippetAuthor()
  const columns = getSnippetColumns({
    t,
    lang: i18n.resolvedLanguage ?? "en",
    getCategory,
    getAuthor,
    actions,
    sort,
    onSortChange,
  })

  return (
    <TableCustom
      columns={columns}
      data={items}
      getRowId={(snippet) => snippet.id}
      loading={loading}
      skeletonRows={Math.min(pageSize, 8)}
      empty={empty}
      rowSelection={selected}
      onRowSelectionChange={onSelectedChange}
      onRowClick={actions.view}
      getRowProps={(snippet) => ({
        tabIndex: 0,
        onKeyDown: (event) => handleSnippetShortcut(event, snippet, actions),
      })}
      getRowClassName={() =>
        "group/row outline-none focus-visible:bg-muted/60 focus-visible:shadow-[inset_2px_0_0_var(--ring)]"
      }
      aria-label={t("list.title")}
    />
  )
}
