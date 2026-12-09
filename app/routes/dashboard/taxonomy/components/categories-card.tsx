import { cn } from "~/lib/utils"
import {
  FolderIcon,
  GripVerticalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"
import { useState, type DragEvent, type KeyboardEvent } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { EmptyState } from "~/components/common/empty-state"
import { Button } from "~/components/ui/button"
import { Skeleton } from "~/components/ui/skeleton"
import { useCategoryMutations } from "~/hooks/apis/use-taxonomy-manage-api"
import { SectionCard } from "~/routes/dashboard/components/section-card"
import { CategoryFormDialog } from "~/routes/dashboard/taxonomy/components/category-form-dialog"
import { ConfirmDeleteDialog } from "~/routes/dashboard/taxonomy/components/confirm-delete-dialog"
import { CountBar } from "~/routes/dashboard/taxonomy/components/count-bar"
import type { ICategory } from "~/shared/models/taxonomy.model"

interface ICategoriesCardProps {
  categories: ICategory[]
  isLoading: boolean
}

const thClass =
  "px-4 py-2.5 text-start text-caption font-semibold whitespace-nowrap text-muted-foreground"

const move = (ids: string[], from: number, to: number) => {
  const next = [...ids]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/** Categories table: drag (or arrow keys on the grip) to reorder. */
export function CategoriesCard({
  categories,
  isLoading,
}: ICategoriesCardProps) {
  const { t } = useTranslation("taxonomy")
  const { reorder, remove } = useCategoryMutations()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ICategory>()
  const [deleting, setDeleting] = useState<ICategory>()
  // Keeps the name in the dialog while it animates out
  const [lastDeleting, setLastDeleting] = useState<ICategory>()
  if (deleting && deleting !== lastDeleting) setLastDeleting(deleting)
  const [dragId, setDragId] = useState<string>()
  const [overId, setOverId] = useState<string>()
  const [announcement, setAnnouncement] = useState("")

  const max = Math.max(1, ...categories.map((item) => item.resourceCount))
  const ids = categories.map((item) => item.id)

  const openCreate = () => {
    setEditing(undefined)
    setFormOpen(true)
  }
  const openEdit = (category: ICategory) => {
    setEditing(category)
    setFormOpen(true)
  }

  const moveTo = (category: ICategory, to: number) => {
    const from = ids.indexOf(category.id)
    if (from === to || to < 0 || to >= ids.length) return
    reorder.mutate(move(ids, from, to))
    setAnnouncement(
      t("category.moved", { name: category.name, position: to + 1 })
    )
  }

  const onGripKeyDown = (event: KeyboardEvent, category: ICategory) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
    event.preventDefault()
    const from = ids.indexOf(category.id)
    moveTo(category, event.key === "ArrowUp" ? from - 1 : from + 1)
    // Keep focus on the grip of the moved row after re-render
    requestAnimationFrame(() =>
      document.getElementById(`grip-${category.id}`)?.focus()
    )
  }

  const dragProps = (category: ICategory) => ({
    draggable: true,
    onDragStart: (event: DragEvent) => {
      event.dataTransfer.effectAllowed = "move"
      event.dataTransfer.setData("text/plain", category.id)
      setDragId(category.id)
    },
    onDragOver: (event: DragEvent) => {
      if (!dragId) return
      event.preventDefault()
      event.dataTransfer.dropEffect = "move"
      if (overId !== category.id) setOverId(category.id)
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      const dragged = categories.find((item) => item.id === dragId)
      if (dragged) moveTo(dragged, ids.indexOf(category.id))
      setDragId(undefined)
      setOverId(undefined)
    },
    onDragEnd: () => {
      setDragId(undefined)
      setOverId(undefined)
    },
  })

  const onDelete = async () => {
    if (!deleting) return
    try {
      await remove.mutateAsync(deleting.id)
      toast.success(t("category.deleted", { name: deleting.name }))
      setDeleting(undefined)
    } catch {
      toast.error(t("saveFailed"))
    }
  }

  const grip = (category: ICategory) => (
    <button
      type="button"
      id={`grip-${category.id}`}
      aria-label={t("category.reorderAria", { name: category.name })}
      onKeyDown={(event) => onGripKeyDown(event, category)}
      className="-ms-1.5 inline-flex h-7 w-4 shrink-0 cursor-grab items-center justify-center rounded-xs text-placeholder hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
    >
      <GripVerticalIcon className="size-4" aria-hidden="true" />
    </button>
  )

  const nameCell = (category: ICategory) => (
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

  const actions = (category: ICategory) => (
    <div className="flex justify-end gap-0.5">
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={t("category.editAria", { name: category.name })}
        onClick={() => openEdit(category)}
      >
        <PencilIcon aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground hover:text-destructive-text"
        aria-label={t("category.deleteAria", { name: category.name })}
        onClick={() => setDeleting(category)}
      >
        <Trash2Icon aria-hidden="true" />
      </Button>
    </div>
  )

  const rowState = (category: ICategory) =>
    cn(
      dragId === category.id && "opacity-50",
      overId === category.id &&
        dragId !== category.id &&
        "shadow-[inset_0_2px_0_var(--brand)]"
    )

  return (
    <SectionCard
      headingId="taxonomy-categories"
      title={t("category.title")}
      description={t("category.summary", { count: categories.length })}
      action={
        <Button size="sm" onClick={openCreate}>
          <PlusIcon aria-hidden="true" />
          {t("category.new")}
        </Button>
      }
    >
      <div className="pt-4">
        {isLoading ? (
          <div className="flex flex-col gap-3 px-4 pb-4">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={FolderIcon}
            title={t("category.empty")}
            description={t("category.emptyHint")}
            className="border-t border-border py-10"
          />
        ) : (
          <>
            {/* ≥ 640 px: table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[560px] border-collapse text-sm leading-5">
                <thead>
                  <tr className="border-b border-border bg-muted">
                    <th scope="col" className={thClass}>
                      {t("category.column")}
                    </th>
                    <th scope="col" className={thClass}>
                      {t("category.slug")}
                    </th>
                    <th scope="col" className={thClass}>
                      {t("resources")}
                    </th>
                    <th scope="col" className={cn(thClass, "text-end")}>
                      <span className="sr-only">{t("table.actions")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr
                      key={category.id}
                      {...dragProps(category)}
                      className={cn(
                        "border-b border-border transition-colors last:border-0 hover:bg-muted/50",
                        rowState(category)
                      )}
                    >
                      <td className="max-w-[300px] px-4 py-2.5 align-middle">
                        <div className="flex items-center gap-1">
                          {grip(category)}
                          {nameCell(category)}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 align-middle">
                        <span className="font-mono text-xs text-muted-foreground">
                          {category.slug}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 align-middle">
                        <CountBar value={category.resourceCount} max={max} />
                      </td>
                      <td className="px-4 py-2.5 align-middle">
                        {actions(category)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* < 640 px: stacked cards */}
            <ul className="border-t border-border sm:hidden">
              {categories.map((category) => (
                <li
                  key={category.id}
                  {...dragProps(category)}
                  className={cn(
                    "flex flex-col gap-2 border-b border-border px-4 py-3 last:border-0",
                    rowState(category)
                  )}
                >
                  <div className="flex items-center gap-1">
                    {grip(category)}
                    <div className="min-w-0 flex-1">{nameCell(category)}</div>
                    {actions(category)}
                  </div>
                  <div className="flex items-center gap-3 ps-[26px]">
                    <span className="font-mono text-xs text-muted-foreground">
                      {category.slug}
                    </span>
                    <CountBar
                      value={category.resourceCount}
                      max={max}
                      className="min-w-0 flex-1"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
        categories={categories}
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
    </SectionCard>
  )
}
