import { FolderIcon, LayersIcon, PlusIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useSearchParams } from "react-router"

import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { FilterPanelCustom } from "~/components/customs/filter-panel-custom"
import { TableCustom } from "~/components/customs/table-custom"
import { Button } from "~/components/ui/button"
import { collectionHelper, NO_COLLECTION } from "~/helpers/collection.helper"
import errorHelper from "~/helpers/error.helper"
import {
  useCategoryList,
  useCategoryMutations,
  useCollectionList,
} from "~/hooks/apis/use-taxonomy-manage-api"
import { usePermission } from "~/hooks/use-permission"
import { toast } from "~/lib/toast"
import { CategoryFormDialog } from "~/routes/dashboard/taxonomy/components/category-form-dialog"
import { ConfirmDeleteDialog } from "~/routes/dashboard/taxonomy/components/confirm-delete-dialog"
import { CountBar } from "~/routes/dashboard/taxonomy/components/count-bar"
import {
  CategoryCollections,
  CategoryName,
  getCategoryColumns,
  RowActions,
} from "~/routes/dashboard/taxonomy/components/taxonomy-columns"
import { TAXONOMY_ERROR } from "~/services/taxonomy.service"
import type { ICategory } from "~/shared/models/taxonomy.model"

const COLLECTION_PARAM = "collection"

/** Categories: each holds snippets and may sit in several collections. */
export default function CategoriesPage() {
  const { t } = useTranslation("taxonomy")
  const { data: categories = [], isLoading } = useCategoryList()
  const { data: collections = [] } = useCollectionList()
  const { remove } = useCategoryMutations()
  const { canManage } = usePermission()

  const [keyword, setKeyword] = useState("")
  // `?collection=<id>` (or `none`): collection cards link here
  const [searchParams, setSearchParams] = useSearchParams()
  const collectionId = searchParams.get(COLLECTION_PARAM)
  const setCollectionId = (value: string | null) =>
    setSearchParams(
      (params) => {
        if (value) params.set(COLLECTION_PARAM, value)
        else params.delete(COLLECTION_PARAM)
        return params
      },
      { replace: true }
    )
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ICategory>()
  const [deleting, setDeleting] = useState<ICategory>()
  // Keeps the name in the dialog while it animates out
  const [lastDeleting, setLastDeleting] = useState<ICategory>()
  if (deleting && deleting !== lastDeleting) setLastDeleting(deleting)

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase()
    return categories.filter(
      (category) =>
        (!collectionId || collectionHelper.isIn(category, collectionId)) &&
        (!query ||
          [category.name, category.slug, category.description].some((text) =>
            text.toLowerCase().includes(query)
          ))
    )
  }, [categories, keyword, collectionId])

  const max = Math.max(1, ...categories.map((item) => item.resourceCount))

  const openCreate = () => {
    setEditing(undefined)
    setFormOpen(true)
  }
  const openEdit = (category: ICategory) => {
    setEditing(category)
    setFormOpen(true)
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      await remove.mutateAsync(deleting.id)
      toast.success(t("category.deleted", { name: deleting.name }))
      setDeleting(undefined)
    } catch (error) {
      // `snippets.category_id` is required: move or delete them first
      toast.error(
        errorHelper.getCode(error) === TAXONOMY_ERROR.CATEGORY_IN_USE
          ? t("category.inUse", { count: deleting.resourceCount })
          : t("saveFailed")
      )
    }
  }

  const columns = getCategoryColumns({
    t,
    collections,
    max,
    onEdit: canManage ? openEdit : undefined,
    onDelete: canManage ? setDeleting : undefined,
  })

  const empty =
    categories.length === 0 ? (
      <EmptyState
        icon={FolderIcon}
        title={t("category.empty")}
        description={t("category.emptyHint")}
        className="py-10"
      />
    ) : (
      <EmptyState
        title={t("noMatch")}
        description={t("noMatchHint")}
        className="py-10"
      />
    )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("category.title")}
        description={t("category.pageDescription")}
        actions={
          canManage && (
            <Button onClick={openCreate}>
              <PlusIcon aria-hidden="true" />
              {t("category.new")}
            </Button>
          )
        }
      />

      <section
        aria-label={t("category.title")}
        className="min-w-0 rounded-lg border border-border bg-card text-card-foreground"
      >
        <FilterPanelCustom
          className="p-4"
          fields={[
            {
              key: "keyword",
              type: "keyword",
              value: keyword,
              onChange: setKeyword,
              placeholder: t("category.filter"),
              "aria-label": t("category.filterLabel"),
            },
            {
              key: "collection",
              type: "select",
              value: collectionId,
              onChange: setCollectionId,
              icon: LayersIcon,
              "aria-label": t("category.collectionColumn"),
              allLabel: t("category.allCollections"),
              options: [
                ...collections.map((collection) => ({
                  value: collection.id,
                  label: collection.name,
                })),
                { value: NO_COLLECTION, label: t("category.noCollection") },
              ],
              className: "w-full sm:w-[200px]",
            },
            { key: "spacer", type: "spacer" },
            {
              key: "count",
              type: "custom",
              render: (
                <span
                  className="text-body-sm text-muted-foreground"
                  aria-live="polite"
                >
                  {t("category.summary", { count: filtered.length })}
                </span>
              ),
            },
          ]}
        />
        <TableCustom
          columns={columns}
          data={filtered}
          getRowId={(category) => category.id}
          loading={isLoading}
          size="sm"
          empty={empty}
          className="border-t border-border"
          mobileClassName="border-t border-border"
          tableClassName="min-w-[680px]"
          aria-label={t("category.title")}
          renderMobileItem={(category) => (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1">
                <div className="min-w-0 flex-1">
                  <CategoryName category={category} />
                </div>
                {canManage && (
                  <RowActions
                    editLabel={t("category.editAria", { name: category.name })}
                    deleteLabel={t("category.deleteAria", {
                      name: category.name,
                    })}
                    onEdit={() => openEdit(category)}
                    onDelete={() => setDeleting(category)}
                  />
                )}
              </div>
              <div className="min-w-0 ps-5.5">
                <CategoryCollections
                  category={category}
                  collections={collections}
                  emptyLabel={t("category.noCollection")}
                />
              </div>
              <div className="flex items-center gap-3 ps-5.5">
                <span className="font-mono text-xs text-muted-foreground">
                  {category.slug}
                </span>
                <CountBar
                  value={category.resourceCount}
                  max={max}
                  className="min-w-0 flex-1"
                />
              </div>
            </div>
          )}
        />
      </section>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
        categories={categories}
        collections={collections}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("category.deleteTitle", { name: lastDeleting?.name })}
        description={t("category.deleteDescription", {
          count: lastDeleting?.resourceCount ?? 0,
        })}
        onConfirm={onDelete}
        loading={remove.isPending}
      />
    </div>
  )
}
