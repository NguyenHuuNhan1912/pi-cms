import { FileTextIcon, PenLineIcon, SearchIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"
import { toast } from "~/lib/toast"

import { DataPagination } from "~/components/common/data-pagination"
import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { Button } from "~/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { commonHelper } from "~/helpers/common.helper"
import {
  useTipCategories,
  useTipCounts,
  useTipList,
  useTipMutations,
} from "~/hooks/apis/use-tip-api"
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
          <Button onClick={() => setFormState({ open: true, tip: null })}>
            <PenLineIcon aria-hidden="true" />
            {t("writeTip")}
          </Button>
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
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
            <InputGroup className="w-full sm:w-[240px]">
              <InputGroupAddon className="ps-3">
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder={t("search")}
                aria-label={t("searchLabel")}
              />
            </InputGroup>
            <Select
              value={categoryId}
              onValueChange={(value) => setCategoryId(value ?? ALL_CATEGORIES)}
              items={[
                { value: ALL_CATEGORIES, label: t("allCategories") },
                ...categories.map((category) => ({
                  value: category.id,
                  label: category.name,
                })),
              ]}
            >
              <SelectTrigger
                className="w-full sm:w-[160px]"
                aria-label={t("categoryFilter")}
              >
                <SelectValue className="truncate" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_CATEGORIES}>
                  {t("allCategories")}
                </SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-[2px]"
                      style={{ background: category.color }}
                    />
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
              onEdit={(tip) => setFormState({ open: true, tip })}
              onDelete={setDeleting}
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
