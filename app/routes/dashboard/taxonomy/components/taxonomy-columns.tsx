import type { ColumnDef } from "@tanstack/react-table"
import type { TFunction } from "i18next"
import { LayersIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { Button } from "~/components/ui/button"
import { Skeleton } from "~/components/ui/skeleton"
import type { TTableFeatures } from "~/shared/constants/table.constant"
import type {
  ICategory,
  ICollection,
  ITaxonomyTag,
} from "~/shared/models/taxonomy.model"

import { CountBar } from "./count-bar"

interface IRowActionsProps {
  editLabel: string
  deleteLabel: string
  onEdit: () => void
  onDelete: () => void
}

/** Edit + delete icon buttons at the end of a row. */
export function RowActions({
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}: IRowActionsProps) {
  return (
    <div className="flex justify-end gap-0.5">
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={editLabel}
        onClick={onEdit}
      >
        <PencilIcon aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground hover:text-destructive-text"
        aria-label={deleteLabel}
        onClick={onDelete}
      >
        <Trash2Icon aria-hidden="true" />
      </Button>
    </div>
  )
}

/** Color square, name and description of a category. */
export function CategoryName({ category }: { category: ICategory }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="size-3 shrink-0 rounded-xs"
        style={{ background: category.color }}
      />
      <div className="min-w-0">
        <div className="truncate font-semibold">{category.name}</div>
        <div className="truncate text-caption text-muted-foreground">
          {category.description}
        </div>
      </div>
    </div>
  )
}

/** The collection holding a category, or "No collection". */
/** The collections listing a category (several, or none). */
export function CategoryCollections({
  category,
  collections,
  emptyLabel,
}: {
  category: ICategory
  collections: ICollection[]
  emptyLabel: string
}) {
  const names = collections
    .filter((collection) => category.collectionIds.includes(collection.id))
    .map((collection) => collection.name)
  return names.length ? (
    <span
      className="inline-flex max-w-full items-center gap-1.5 text-body-sm"
      title={names.join(", ")}
    >
      <LayersIcon
        className="size-3.5 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <span className="truncate">{names.join(", ")}</span>
    </span>
  ) : (
    <span className="text-body-sm text-placeholder">{emptyLabel}</span>
  )
}

interface ICategoryColumnsOptions {
  t: TFunction<"taxonomy">
  collections: ICollection[]
  /** Largest snippet count, for the bars. */
  max: number
  /** Admins only; without it the actions column is hidden. */
  onEdit?: (category: ICategory) => void
  onDelete?: (category: ICategory) => void
}

export function getCategoryColumns({
  t,
  collections,
  max,
  onEdit,
  onDelete,
}: ICategoryColumnsOptions): ColumnDef<TTableFeatures, ICategory>[] {
  const columns: ColumnDef<TTableFeatures, ICategory>[] = [
    {
      id: "name",
      header: () => t("category.column"),
      meta: {
        className: "max-w-[300px]",
        skeleton: <Skeleton className="h-8 w-48" />,
      },
      cell: ({ row }) => <CategoryName category={row.original} />,
    },
    {
      id: "collection",
      header: () => t("category.collectionColumn"),
      meta: { className: "max-w-45" },
      cell: ({ row }) => (
        <CategoryCollections
          category={row.original}
          collections={collections}
          emptyLabel={t("category.noCollection")}
        />
      ),
    },
    {
      id: "slug",
      header: () => t("category.slug"),
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.slug}
        </span>
      ),
    },
    {
      id: "resources",
      header: () => t("resources"),
      cell: ({ row }) => (
        <CountBar value={row.original.resourceCount} max={max} />
      ),
    },
  ]
  if (onEdit && onDelete) {
    columns.push({
      id: "actions",
      header: () => <span className="sr-only">{t("table.actions")}</span>,
      meta: { className: "text-end" },
      cell: ({ row: { original: category } }) => (
        <RowActions
          editLabel={t("category.editAria", { name: category.name })}
          deleteLabel={t("category.deleteAria", { name: category.name })}
          onEdit={() => onEdit(category)}
          onDelete={() => onDelete(category)}
        />
      ),
    })
  }
  return columns
}

interface ITagColumnsOptions {
  t: TFunction<"taxonomy">
  max: number
  onEdit?: (tag: ITaxonomyTag) => void
  onDelete?: (tag: ITaxonomyTag) => void
}

export function getTagColumns({
  t,
  max,
  onEdit,
  onDelete,
}: ITagColumnsOptions): ColumnDef<TTableFeatures, ITaxonomyTag>[] {
  const columns: ColumnDef<TTableFeatures, ITaxonomyTag>[] = [
    {
      id: "name",
      header: () => t("tag.column"),
      meta: { skeleton: <Skeleton className="h-6 w-28" /> },
      cell: ({ row: { original: tag } }) => (
        <span className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-muted px-2 text-[12.5px] font-medium">
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
            style={{ background: tag.color }}
          />
          #{tag.name}
        </span>
      ),
    },
    {
      id: "slug",
      header: () => t("category.slug"),
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.slug}
        </span>
      ),
    },
    {
      id: "resources",
      header: () => t("resources"),
      cell: ({ row }) => (
        <CountBar value={row.original.resourceCount} max={max} />
      ),
    },
  ]
  if (onEdit && onDelete) {
    columns.push({
      id: "actions",
      header: () => <span className="sr-only">{t("table.actions")}</span>,
      meta: { className: "text-end" },
      cell: ({ row: { original: tag } }) => (
        <RowActions
          editLabel={t("tag.editAria", { name: tag.name })}
          deleteLabel={t("tag.deleteAria", { name: tag.name })}
          onEdit={() => onEdit(tag)}
          onDelete={() => onDelete(tag)}
        />
      ),
    })
  }
  return columns
}
