import { DownloadIcon, PlusIcon, StarIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import { DataPagination } from "~/components/common/data-pagination"
import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { Button, buttonVariants } from "~/components/ui/button"
import { useSnippetCounts, useSnippetList } from "~/hooks/apis/use-snippet-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { TSnippetTab } from "~/shared/models/snippet.model"

import { showActionToast } from "./components/action-toast"
import { DeleteSnippetDialog } from "./components/delete-snippet-dialog"
import { SnippetCardList } from "./components/snippet-card-list"
import { SnippetTable } from "./components/snippet-table"
import { SnippetToolbar } from "./components/snippet-toolbar"
import { UnderlineTabs } from "./components/underline-tabs"
import { useSnippetActions } from "./components/use-snippet-actions"
import { useSnippetFilters } from "./components/use-snippet-filters"
import { downloadSnippets } from "./utils"

export default function SnippetsPage() {
  const { t } = useTranslation("snippets")
  const filters = useSnippetFilters()
  const { dataList, totalPage, totalElement, isLoading, isFetching } =
    useSnippetList(filters.params)
  const { data: counts } = useSnippetCounts()
  const {
    actions,
    pendingDelete,
    setPendingDelete,
    confirmDelete,
    isDeleting,
  } = useSnippetActions()
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const from = totalElement ? (filters.page - 1) * filters.size + 1 : 0
  const to = Math.min(filters.page * filters.size, totalElement)

  const tabs: { value: TSnippetTab; label: string; count?: number }[] = [
    { value: "all", label: t("tabs.all"), count: counts?.all },
    {
      value: "favorites",
      label: t("tabs.favorites"),
      count: counts?.favorites,
    },
    { value: "drafts", label: t("tabs.drafts"), count: counts?.drafts },
    { value: "archived", label: t("tabs.archived") },
  ]

  const handleExport = () => {
    const items = selected.size
      ? dataList.filter((item) => selected.has(item.id))
      : dataList
    downloadSnippets(items)
    showActionToast({
      title: t("toast.exported", { count: items.length }),
      duration: 3000,
    })
  }

  const empty = filters.hasFilters ? (
    <EmptyState
      title={t("empty.filteredTitle")}
      description={t("empty.filteredDescription")}
      action={
        <Button variant="outline" onClick={filters.clearFilters}>
          {t("empty.clearFilters")}
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={filters.tab === "favorites" ? StarIcon : undefined}
      title={t(`empty.${filters.tab}Title`)}
      description={t(`empty.${filters.tab}Description`)}
      action={
        filters.tab === "all" && (
          <Link to={PATHS.SNIPPET_CREATE} className={buttonVariants()}>
            <PlusIcon aria-hidden="true" />
            {t("list.addNew")}
          </Link>
        )
      }
    />
  )

  return (
    <div className="flex flex-col gap-6 max-sm:gap-4 max-sm:pb-20">
      <PageHeader
        title={t("list.title")}
        description={t("list.description")}
        actions={
          <>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={!dataList.length}
              className="max-sm:hidden"
            >
              <DownloadIcon aria-hidden="true" />
              {t("common:actions.export")}
            </Button>
            <Link
              to={PATHS.SNIPPET_CREATE}
              className={buttonVariants({ className: "max-sm:hidden" })}
            >
              <PlusIcon aria-hidden="true" />
              {t("list.addNew")}
            </Link>
          </>
        }
      />

      <section className="min-w-0 rounded-lg border border-border bg-card text-card-foreground max-sm:border-0 max-sm:bg-transparent">
        <div className="px-4 max-sm:px-0">
          <UnderlineTabs
            aria-label={t("tabs.label")}
            items={tabs}
            value={filters.tab}
            onValueChange={(tab) => {
              setSelected(new Set())
              filters.setTab(tab)
            }}
          />
        </div>

        <SnippetToolbar filters={filters} />

        <div
          className="border-t border-border transition-opacity aria-busy:opacity-70 max-sm:border-0"
          aria-busy={isFetching && !isLoading}
        >
          <div className="max-sm:hidden">
            <SnippetTable
              items={dataList}
              loading={isLoading}
              pageSize={filters.size}
              selected={selected}
              onSelectedChange={setSelected}
              sort={filters.sort}
              onSortChange={(sort) => filters.setFilters({ sort })}
              actions={actions}
              empty={empty}
            />
          </div>
          <div className="sm:hidden">
            {!isLoading && !dataList.length ? (
              <div className="rounded-lg border border-border bg-card">
                {empty}
              </div>
            ) : (
              <SnippetCardList
                items={dataList}
                loading={isLoading}
                actions={actions}
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 max-sm:mt-4 max-sm:justify-center max-sm:border-0 max-sm:px-0">
          <span className="text-body-sm text-muted-foreground max-sm:hidden">
            {t("common:table.selected", {
              selected: selected.size,
              total: totalElement,
            })}
            {" · "}
            {t("common:table.showing", { from, to })}
          </span>
          <DataPagination
            page={filters.page}
            totalPages={totalPage}
            onPageChange={(page) => filters.setFilters({ page })}
            pageSize={filters.size}
            onPageSizeChange={(size) => filters.setFilters({ size })}
            className="max-sm:justify-center"
          />
        </div>
      </section>

      {/* Mobile: primary action docked at the bottom */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card px-4 py-3 sm:hidden">
        <Link
          to={PATHS.SNIPPET_CREATE}
          className={buttonVariants({ size: "lg", className: "w-full" })}
        >
          <PlusIcon aria-hidden="true" />
          {t("list.addShort")}
        </Link>
      </div>

      <DeleteSnippetDialog
        snippet={pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
      />
    </div>
  )
}
