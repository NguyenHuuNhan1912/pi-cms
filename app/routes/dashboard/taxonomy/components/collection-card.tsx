import {
  EllipsisIcon,
  FolderOpenIcon,
  FolderPlusIcon,
  ListChecksIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
  type LucideIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"

import { isRowClick } from "~/components/customs/table-custom"
import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { cn } from "~/lib/utils"
import {
  ToneIcon,
  type TIconTone,
} from "~/routes/dashboard/components/tone-icon"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ICategory, ICollection } from "~/shared/models/taxonomy.model"

/** Category chips shown on a card before "+N". */
const MAX_CHIPS = 6

/** The categories page, filtered to one collection. */
export const collectionCategoriesPath = (collectionId: string) =>
  `${PATHS.CATEGORIES}?collection=${collectionId}`

interface ICollectionCardProps {
  collection: ICollection
  /** Its categories, in display order. */
  categories: ICategory[]
  icon: LucideIcon
  tone: TIconTone
  canManage: boolean
  onEdit: () => void
  onDelete: () => void
  /** Pick existing categories (opens the collection form). */
  onAddExisting: () => void
  /** New category already set to this collection. */
  onCreateCategory: () => void
  onEditCategory: (category: ICategory) => void
  onRemoveCategory: (category: ICategory) => void
}

/**
 * Collection card: clicking it opens its categories. Admins edit a category
 * by clicking its chip, take it out with ×, or add more with "Add".
 */
export function CollectionCard({
  collection,
  categories,
  icon,
  tone,
  canManage,
  onEdit,
  onDelete,
  onAddExisting,
  onCreateCategory,
  onEditCategory,
  onRemoveCategory,
}: ICollectionCardProps) {
  const { t } = useTranslation("taxonomy")
  const navigate = useNavigate()
  const detailPath = collectionCategoriesPath(collection.id)
  const hidden = categories.length - MAX_CHIPS

  return (
    <li
      onClick={(event) => isRowClick(event) && navigate(detailPath)}
      className="flex min-w-0 cursor-pointer flex-col rounded-lg border border-border bg-card p-5 text-card-foreground transition-colors hover:border-input hover:bg-muted/30"
    >
      <div className="flex items-start justify-between">
        <ToneIcon icon={icon} tone={tone} size="lg" />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label={t("collection.actionsAria", {
                  name: collection.name,
                })}
              />
            }
          >
            <EllipsisIcon aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => navigate(detailPath)}>
              <FolderOpenIcon aria-hidden="true" />
              {t("collection.viewCategories")}
            </DropdownMenuItem>
            {canManage && (
              <>
                <DropdownMenuItem onClick={onEdit}>
                  <PencilIcon aria-hidden="true" />
                  {t("actions.edit")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  <Trash2Icon aria-hidden="true" />
                  {t("actions.delete")}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <h3 className="mt-3.5 text-h4">
        <Link
          to={detailPath}
          className="outline-none hover:underline focus-visible:underline"
        >
          {collection.name}
        </Link>
      </h3>
      {collection.description && (
        <p className="mt-1 text-body-sm text-muted-foreground">
          {collection.description}
        </p>
      )}

      <ul
        aria-label={t("collection.categories")}
        className="mt-4 flex flex-wrap gap-1.5"
      >
        {categories.length === 0 && !canManage && (
          <li className="text-caption text-muted-foreground">
            {t("collection.noChildren")}
          </li>
        )}
        {categories.slice(0, MAX_CHIPS).map((category) => (
          <li
            key={category.id}
            className={cn(
              "inline-flex h-7 max-w-full items-center rounded-sm bg-muted text-caption font-medium",
              canManage ? "ps-0.5 pe-0.5" : "px-2"
            )}
          >
            {canManage ? (
              <>
                <button
                  type="button"
                  onClick={() => onEditCategory(category)}
                  aria-label={t("category.editAria", { name: category.name })}
                  className="inline-flex h-6 min-w-0 items-center gap-1.5 rounded-xs px-1.5 outline-none hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <CategoryDot color={category.color} />
                  <span className="truncate">{category.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveCategory(category)}
                  aria-label={t("collection.removeCategory", {
                    name: category.name,
                  })}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-muted-foreground outline-none hover:bg-background hover:text-destructive-text focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <XIcon className="size-3.5" aria-hidden="true" />
                </button>
              </>
            ) : (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <CategoryDot color={category.color} />
                <span className="truncate">{category.name}</span>
              </span>
            )}
          </li>
        ))}
        {hidden > 0 && (
          <li>
            <Link
              to={detailPath}
              aria-label={t("collection.moreCategories", { count: hidden })}
              className="inline-flex h-7 items-center rounded-sm bg-muted px-2 text-caption font-medium text-muted-foreground hover:text-foreground"
            >
              +{hidden}
            </Link>
          </li>
        )}
        {canManage && (
          <li>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex h-7 items-center gap-1 rounded-sm border border-dashed border-input px-2 text-caption font-medium text-muted-foreground outline-none hover:border-ring hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  />
                }
              >
                <PlusIcon className="size-3.5" aria-hidden="true" />
                {t("collection.addCategory")}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem onClick={onAddExisting}>
                  <ListChecksIcon aria-hidden="true" />
                  {t("collection.addExisting")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onCreateCategory}>
                  <FolderPlusIcon aria-hidden="true" />
                  {t("collection.createCategory")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        )}
      </ul>

      <p className="mt-auto pt-3 text-caption text-muted-foreground">
        {t("collection.categoryCount", { count: categories.length })} ·{" "}
        {t("resourceCount", { count: collection.resourceCount })}
      </p>
    </li>
  )
}

function CategoryDot({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-2 shrink-0 rounded-[2px]"
      style={{ background: color }}
    />
  )
}
