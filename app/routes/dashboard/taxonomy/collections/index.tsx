import {
  BookOpenIcon,
  GlobeIcon,
  LayersIcon,
  PlusIcon,
  SquarePenIcon,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { AlertDialogCustom } from "~/components/customs/alert-dialog-custom"
import { FilterPanelCustom } from "~/components/customs/filter-panel-custom"
import { Button } from "~/components/ui/button"
import { Skeleton } from "~/components/ui/skeleton"
import {
  useCategoryList,
  useCollectionList,
  useCollectionMutations,
} from "~/hooks/apis/use-taxonomy-manage-api"
import { usePermission } from "~/hooks/use-permission"
import type { TIconTone } from "~/routes/dashboard/components/tone-icon"
import { CategoryFormDialog } from "~/routes/dashboard/taxonomy/components/category-form-dialog"
import { CollectionCard } from "~/routes/dashboard/taxonomy/components/collection-card"
import { CollectionFormDialog } from "~/routes/dashboard/taxonomy/components/collection-form-dialog"
import { ConfirmDeleteDialog } from "~/routes/dashboard/taxonomy/components/confirm-delete-dialog"
import type { ICategory, ICollection } from "~/shared/models/taxonomy.model"

// TODO(assumption): collections have no icon field yet; cycle through these.
const ICONS: LucideIcon[] = [BookOpenIcon, SquarePenIcon, GlobeIcon, LayersIcon]
const TONES: TIconTone[] = ["green", "info", "violet", "warning"]

interface IRemoving {
  category: ICategory
  collection: ICollection
}

interface ICategoryDialogState {
  open: boolean
  category?: ICategory
  collectionId?: string
}

/** Collections: each groups categories, which hold the snippets. */
export default function CollectionsPage() {
  const { t } = useTranslation("taxonomy")
  const collectionsQuery = useCollectionList()
  const categoriesQuery = useCategoryList()
  const collections = useMemo(
    () => collectionsQuery.data ?? [],
    [collectionsQuery.data]
  )
  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )
  const isLoading = collectionsQuery.isLoading || categoriesQuery.isLoading
  const { remove, removeCategory } = useCollectionMutations()
  const { canManage } = usePermission()
  const [keyword, setKeyword] = useState("")

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ICollection>()
  const [categoryDialog, setCategoryDialog] = useState<ICategoryDialogState>({
    open: false,
  })
  const [deleting, setDeleting] = useState<ICollection>()
  // Keeps the name in the dialog while it animates out
  const [lastDeleting, setLastDeleting] = useState<ICollection>()
  if (deleting && deleting !== lastDeleting) setLastDeleting(deleting)
  /** The category to take out of the collection. */
  const [removing, setRemoving] = useState<IRemoving>()
  const [lastRemoving, setLastRemoving] = useState<IRemoving>()
  if (removing && removing !== lastRemoving) setLastRemoving(removing)

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase()
    return query
      ? collections.filter((collection) =>
          [collection.name, collection.slug, collection.description].some(
            (text) => text.toLowerCase().includes(query)
          )
        )
      : collections
  }, [collections, keyword])

  /** Categories of a collection, by name (the category list order). */
  const childrenOf = (collection: ICollection) =>
    categories.filter((category) =>
      collection.categoryIds.includes(category.id)
    )

  const openCollectionForm = (collection?: ICollection) => {
    setEditing(collection)
    setFormOpen(true)
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      await remove.mutateAsync(deleting.id)
      toast.success(t("collection.deleted", { name: deleting.name }))
      setDeleting(undefined)
    } catch {
      toast.error(t("saveFailed"))
    }
  }

  const onRemoveCategory = async () => {
    if (!removing) return
    const { category, collection } = removing
    try {
      await removeCategory.mutateAsync({
        collectionId: collection.id,
        categoryId: category.id,
      })
      toast.success(
        t("collection.categoryRemoved", {
          name: category.name,
          collection: collection.name,
        })
      )
      setRemoving(undefined)
    } catch {
      toast.error(t("saveFailed"))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("collection.title")}
        description={t("collection.pageDescription")}
        actions={
          canManage && (
            <Button onClick={() => openCollectionForm()}>
              <PlusIcon aria-hidden="true" />
              {t("collection.new")}
            </Button>
          )
        }
      />

      <FilterPanelCustom
        fields={[
          {
            key: "keyword",
            type: "keyword",
            value: keyword,
            onChange: setKeyword,
            placeholder: t("collection.filter"),
            "aria-label": t("collection.filterLabel"),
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
                {t("collection.summary", { count: filtered.length })}
              </span>
            ),
          },
        ]}
      />

      {isLoading ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-[200px] rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={collections.length ? undefined : LayersIcon}
          title={collections.length ? t("noMatch") : t("collection.empty")}
          description={
            collections.length ? t("noMatchHint") : t("collection.emptyHint")
          }
          className="rounded-lg border border-dashed border-border py-10"
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
          {filtered.map((collection, index) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              categories={childrenOf(collection)}
              icon={ICONS[index % ICONS.length]}
              tone={TONES[index % TONES.length]}
              canManage={canManage}
              onEdit={() => openCollectionForm(collection)}
              onDelete={() => setDeleting(collection)}
              onAddExisting={() => openCollectionForm(collection)}
              onCreateCategory={() =>
                setCategoryDialog({ open: true, collectionId: collection.id })
              }
              onEditCategory={(category) =>
                setCategoryDialog({ open: true, category })
              }
              onRemoveCategory={(category) =>
                setRemoving({ category, collection })
              }
            />
          ))}
        </ul>
      )}

      <CollectionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        collection={editing}
        categories={categories}
      />
      <CategoryFormDialog
        open={categoryDialog.open}
        onOpenChange={(open) =>
          setCategoryDialog((state) => ({ ...state, open }))
        }
        category={categoryDialog.category}
        categories={categories}
        collections={collections}
        defaultCollectionId={categoryDialog.collectionId}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("collection.deleteTitle", { name: lastDeleting?.name })}
        description={t("collection.deleteDescription")}
        onConfirm={onDelete}
        loading={remove.isPending}
      />
      <AlertDialogCustom
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(undefined)}
        title={t("collection.removeCategoryTitle", {
          name: lastRemoving?.category.name,
          collection: lastRemoving?.collection.name,
        })}
        description={t("collection.removeCategoryDescription")}
        okText={t("collection.removeCategoryOk")}
        onOk={onRemoveCategory}
        destructive
        loading={removeCategory.isPending}
      />
    </div>
  )
}
