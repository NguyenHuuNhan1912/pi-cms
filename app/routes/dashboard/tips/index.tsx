import { FileTextIcon, PenLineIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"
import { toast } from "~/lib/toast"

import { DataPagination } from "~/components/common/data-pagination"
import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { Button } from "~/components/ui/button"
import { commonHelper } from "~/helpers/common.helper"
import {
  useTipCategories,
  useTipCounts,
  useTipList,
  useTipMutations,
} from "~/hooks/apis/use-tip-api"
import { usePermission } from "~/hooks/use-permission"
import { useDebounceValue } from "~/hooks/use-debounce-value"
import { TIP_PAGE_SIZE } from "~/services/tip.service"
import { PATHS } from "~/shared/constants/routes.constant"
import { EResourceStatus } from "~/shared/enums/common.enum"
import type { ITip } from "~/shared/models/tip.model"

import { ConfirmDeleteDialog } from "~/routes/dashboard/base-components/components/confirm-delete-dialog"
import { SegmentedTabs } from "~/routes/dashboard/base-components/components/segmented-tabs"
import { FeaturedTipCard } from "./components/featured-tip-card"
import { TipFormDialog } from "./components/tip-form-dialog"
import { TipList } from "./components/tip-list"
import { FilterPanelCustom } from "~/components/customs/filter-panel-custom"

type TStatusTab = "all" | EResourceStatus

const STATUS_TABS: EResourceStatus[] = [
  EResourceStatus.Published,
  EResourceStatus.InReview,
  EResourceStatus.Draft,
  EResourceStatus.Archived,
]
const ALL_CATEGORIES = "all"

export default function TipsPage() {
  const { t } = useTranslation("tips")
  const navigate = useNavigate()
  const [status, setStatus] = useState<TStatusTab>("all")
  const [keyword, setKeyword] = useState("")
  const [categoryId, setCategoryId] = useState<string>(ALL_CATEGORIES)
  const [page, setPage] = useState(1)
  const [formState, setFormState] = useState<{
    open: boolean
    tip: ITip | null
  }>({
    open: false,
    tip: null,
  })
  const [deleting, setDeleting] = useState<ITip | null>(null)
  const { canManage } = usePermission()

  const debouncedKeyword = useDebounceValue(keyword.trim(), 300)
  const filters = {
    keyword: debouncedKeyword || undefined,
    categoryId: categoryId === ALL_CATEGORIES ? undefined : categoryId,
  }
  const list = useTipList({
    ...filters,
    status: status === "all" ? undefined : status,
    page,
    size: TIP_PAGE_SIZE,
  })
  const { data: counts } = useTipCounts(filters)
  const { categories } = useTipCategories()
  const { remove } = useTipMutations()

  // Back to the first page whenever the result set changes shape
  // (adjusted during render instead of in an effect: no extra paint)
  const filterKey = [status, debouncedKeyword, categoryId].join("|")
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey)
    setPage(1)
  }

  const from = list.totalElement ? (list.page - 1) * list.pageSize + 1 : 0
  const to = Math.min(list.page * list.pageSize, list.totalElement)

  const handleDelete = async () => {
    if (!deleting) return
    await remove.mutateAsync(deleting.id)
    toast.success(t("messages.deleted"))
    setDeleting(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          canManage && (
            <Button onClick={() => setFormState({ open: true, tip: null })}>
              <PenLineIcon aria-hidden="true" />
              {t("writeTip")}
            </Button>
          )
        }
      />

      <FeaturedTipCard />

      <section
        aria-label={t("listLabel")}
        className="min-w-0 rounded-lg border border-border bg-card text-card-foreground"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <SegmentedTabs
            aria-label={t("statusTabs")}
            value={status}
            onValueChange={setStatus}
            items={[
              {
                value: "all" as TStatusTab,
                label: t("all"),
                count: counts?.all,
              },
              ...STATUS_TABS.map((value) => ({
                value: value as TStatusTab,
                label: t(
                  `enums.resourceStatus.${commonHelper.toEnumKey(value)}`
                ),
                count: counts?.[value],
              })),
            ]}
          />
          <FilterPanelCustom
            aria-label={t("filtersLabel")}
            className="w-full sm:w-auto sm:flex-nowrap"
            fields={[
              {
                key: "keyword",
                type: "keyword",
                value: keyword,
                onChange: setKeyword,
                placeholder: t("search"),
                "aria-label": t("searchLabel"),
                className: "sm:w-[240px]",
              },
              {
                key: "category",
                type: "select",
                value: categoryId === ALL_CATEGORIES ? null : categoryId,
                onChange: (value) => setCategoryId(value ?? ALL_CATEGORIES),
                "aria-label": t("categoryFilter"),
                allLabel: t("allCategories"),
                options: categories.map((category) => ({
                  value: category.id,
                  label: category.name,
                  color: category.color,
                })),
                className: "w-full sm:w-[160px]",
              },
            ]}
          />
        </div>

        <div className="border-t border-border">
          {!list.isLoading && !list.dataList.length ? (
            <EmptyState
              icon={FileTextIcon}
              title={t("empty.title")}
              description={t("empty.description")}
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setKeyword("")
                    setCategoryId(ALL_CATEGORIES)
                    setStatus("all")
                  }}
                >
                  {t("empty.reset")}
                </Button>
              }
            />
          ) : (
            <TipList
              tips={list.dataList}
              loading={list.isLoading}
              onEdit={
                canManage
                  ? (tip) => setFormState({ open: true, tip })
                  : undefined
              }
              onDelete={canManage ? setDeleting : undefined}
            />
          )}
        </div>

        {list.totalElement > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
            <span
              className="text-body-sm text-muted-foreground"
              aria-live="polite"
            >
              {t("showing", { from, to, total: list.totalElement })}
            </span>
            <DataPagination
              page={list.page}
              totalPages={list.totalPage}
              onPageChange={setPage}
            />
          </div>
        )}
      </section>

      <TipFormDialog
        open={formState.open}
        tip={formState.tip}
        onOpenChange={(open) => setFormState((state) => ({ ...state, open }))}
        onSaved={(tip) => {
          if (!formState.tip) navigate(PATHS.TIP_DETAIL(tip.slug))
        }}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("deleteDialog.title")}
        description={t("deleteDialog.description", { title: deleting?.title })}
        confirmLabel={t("deleteDialog.confirm")}
        loading={remove.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
