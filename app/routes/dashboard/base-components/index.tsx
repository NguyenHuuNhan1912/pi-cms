import { LayoutGridIcon, PlusIcon, SlidersHorizontalIcon } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { DataPagination } from "~/components/common/data-pagination"
import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { Skeleton } from "~/components/ui/skeleton"
import {
  useComponentCounts,
  useComponentDetail,
  useComponentList,
  useComponentMutations,
} from "~/hooks/apis/use-component-api"
import { usePermission } from "~/hooks/use-permission"
import { useDebounceValue } from "~/hooks/use-debounce-value"
import { DEFAULT_PAGE_SIZE } from "~/shared/constants/common.constant"
import type { EFramework } from "~/shared/enums/common.enum"
import type {
  IBaseComponent,
  TComponentSort,
} from "~/shared/models/component.model"

import { ComponentCard } from "./components/component-card"
import { ComponentDetailPanel } from "./components/component-detail-panel"
import { ComponentFormDialog } from "./components/component-form-dialog"
import { ConfirmDeleteDialog } from "./components/confirm-delete-dialog"
import { FRAMEWORK_META, FRAMEWORKS } from "./components/framework-badge"
import { SegmentedTabs } from "./components/segmented-tabs"
import { FilterPanelCustom } from "~/components/customs/filter-panel-custom"

type TFrameworkTab = "all" | EFramework

const SORTS: TComponentSort[] = ["featured", "copies", "updatedAt", "name"]

function CardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <Skeleton className="h-[120px] rounded-none" />
      <div className="flex flex-col gap-2 px-4 py-3.5">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-full" />
      </div>
      <div className="border-t border-border px-3 py-2.5">
        <Skeleton className="h-8 w-36" />
      </div>
    </div>
  )
}

export default function ComponentsPage() {
  const { t } = useTranslation("components")
  const [framework, setFramework] = useState<TFrameworkTab>("all")
  const [keyword, setKeyword] = useState("")
  const [sortBy, setSortBy] = useState<TComponentSort>("featured")
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [formState, setFormState] = useState<{
    open: boolean
    component: IBaseComponent | null
  }>({ open: false, component: null })
  const [deleting, setDeleting] = useState<IBaseComponent | null>(null)
  const { canManage } = usePermission()
  const panelRef = useRef<HTMLElement>(null)

  const debouncedKeyword = useDebounceValue(keyword.trim(), 300)
  const { dataList, totalPage, isLoading } = useComponentList({
    keyword: debouncedKeyword || undefined,
    framework: framework === "all" ? undefined : framework,
    sortBy,
    page,
    size: DEFAULT_PAGE_SIZE,
  })
  const { data: counts } = useComponentCounts(debouncedKeyword || undefined)
  const { remove, trackCopy } = useComponentMutations()

  // Back to the first page whenever the result set changes shape
  // (adjusted during render instead of in an effect: no extra paint)
  const filterKey = [framework, debouncedKeyword, sortBy].join("|")
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey)
    setPage(1)
  }

  const activeId = selectedId ?? dataList[0]?.id ?? null
  const { data: selected } = useComponentDetail(panelOpen ? activeId : null)

  const tabs = useMemo(
    () => [
      { value: "all" as TFrameworkTab, label: t("all"), count: counts?.all },
      ...FRAMEWORKS.map((value) => ({
        value: value as TFrameworkTab,
        label: FRAMEWORK_META[value].label,
        count: counts?.[value],
      })),
    ],
    [counts, t]
  )

  const handleSelect = (id: string) => {
    setSelectedId(id)
    setPanelOpen(true)
    // On narrow screens the panel sits below the grid: bring it into view
    requestAnimationFrame(() => {
      const panel = panelRef.current
      if (panel && panel.getBoundingClientRect().top > window.innerHeight) {
        panel.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    })
  }

  const handleCopied = (component: IBaseComponent) => {
    trackCopy.mutate(component.id)
  }

  const handleDelete = async () => {
    if (!deleting) return
    await remove.mutateAsync(deleting.id)
    toast.success(t("messages.deleted", { name: deleting.name }))
    if (activeId === deleting.id) setSelectedId(null)
    setDeleting(null)
  }

  const showPanel = panelOpen && Boolean(selected)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          canManage && (
            <Button
              onClick={() => setFormState({ open: true, component: null })}
            >
              <PlusIcon aria-hidden="true" />
              {t("addComponent")}
            </Button>
          )
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          aria-label={t("frameworkTabs")}
          value={framework}
          onValueChange={setFramework}
          items={tabs}
        />
        <FilterPanelCustom
          className="w-full flex-nowrap sm:w-auto"
          fields={[
            {
              key: "keyword",
              type: "keyword",
              value: keyword,
              onChange: setKeyword,
              placeholder: t("search"),
              "aria-label": t("searchLabel"),
              className: "flex-1 sm:w-[260px] sm:flex-none",
            },
            {
              key: "sort",
              type: "custom",
              render: (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={t("filters")}
                      />
                    }
                  >
                    <SlidersHorizontalIcon aria-hidden="true" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>{t("sortBy")}</DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={sortBy}
                        onValueChange={(value) =>
                          setSortBy(value as TComponentSort)
                        }
                      >
                        {SORTS.map((value) => (
                          <DropdownMenuRadioItem key={value} value={value}>
                            {t(`sort.${value}`)}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              ),
            },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          {isLoading ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
              {Array.from({ length: 6 }, (_, index) => (
                <CardSkeleton key={index} />
              ))}
            </div>
          ) : dataList.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4">
              {dataList.map((component) => (
                <ComponentCard
                  key={component.id}
                  component={component}
                  selected={showPanel && component.id === activeId}
                  onSelect={() => handleSelect(component.id)}
                  onEdit={
                    canManage
                      ? () => setFormState({ open: true, component })
                      : undefined
                  }
                  onDelete={
                    canManage ? () => setDeleting(component) : undefined
                  }
                  onCopied={() => handleCopied(component)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-card">
              <EmptyState
                icon={LayoutGridIcon}
                title={t("empty.title")}
                description={t("empty.description")}
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setKeyword("")
                      setFramework("all")
                    }}
                  >
                    {t("empty.reset")}
                  </Button>
                }
              />
            </div>
          )}
          {totalPage > 1 && (
            <DataPagination
              page={page}
              totalPages={totalPage}
              onPageChange={setPage}
              className="justify-center"
            />
          )}
        </div>

        {showPanel && selected && (
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
            <ComponentDetailPanel
              key={selected.id}
              ref={panelRef}
              component={selected}
              onClose={() => setPanelOpen(false)}
              onEdit={
                canManage
                  ? () => setFormState({ open: true, component: selected })
                  : undefined
              }
              onDelete={canManage ? () => setDeleting(selected) : undefined}
              onCopied={() => handleCopied(selected)}
            />
          </div>
        )}
      </div>

      <ComponentFormDialog
        open={formState.open}
        component={formState.component}
        onOpenChange={(open) => setFormState((state) => ({ ...state, open }))}
        onSaved={(component) => handleSelect(component.id)}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("deleteDialog.title", { name: deleting?.name })}
        description={t("deleteDialog.description")}
        confirmLabel={t("deleteDialog.confirm")}
        loading={remove.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
