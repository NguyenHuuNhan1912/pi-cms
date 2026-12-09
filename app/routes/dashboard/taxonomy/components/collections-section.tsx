import {
  BookOpenIcon,
  EllipsisIcon,
  GlobeIcon,
  LayersIcon,
  PencilIcon,
  PlusIcon,
  SquarePenIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { EmptyState } from "~/components/common/empty-state"
import { UserAvatar } from "~/components/common/user-avatar"
import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { Skeleton } from "~/components/ui/skeleton"
import { useCollectionMutations } from "~/hooks/apis/use-taxonomy-manage-api"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import {
  ToneIcon,
  type TIconTone,
} from "~/routes/dashboard/components/tone-icon"
import { CollectionFormDialog } from "~/routes/dashboard/taxonomy/components/collection-form-dialog"
import { ConfirmDeleteDialog } from "~/routes/dashboard/taxonomy/components/confirm-delete-dialog"
import type { ICollection } from "~/shared/models/taxonomy.model"

// TODO(assumption): collections have no icon field yet; cycle through these.
const ICONS: LucideIcon[] = [BookOpenIcon, SquarePenIcon, GlobeIcon, LayersIcon]
const TONES: TIconTone[] = ["green", "info", "violet", "warning"]

interface ICollectionsSectionProps {
  collections: ICollection[]
  isLoading: boolean
}

export function CollectionsSection({
  collections,
  isLoading,
}: ICollectionsSectionProps) {
  const { t } = useTranslation("taxonomy")
  const { getUser } = useLookups()
  const { remove } = useCollectionMutations()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ICollection>()
  const [deleting, setDeleting] = useState<ICollection>()
  // Keeps the name in the dialog while it animates out
  const [lastDeleting, setLastDeleting] = useState<ICollection>()
  if (deleting && deleting !== lastDeleting) setLastDeleting(deleting)

  const openCreate = () => {
    setEditing(undefined)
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

  return (
    <section
      aria-labelledby="taxonomy-collections"
      className="flex flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="taxonomy-collections" className="text-h3 tracking-[-0.01em]">
          {t("collection.title")}
        </h2>
        <Button variant="ghost" size="sm" onClick={openCreate}>
          <PlusIcon aria-hidden="true" />
          {t("collection.new")}
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-[188px] rounded-lg" />
          ))}
        </div>
      ) : collections.length === 0 ? (
        <EmptyState
          icon={LayersIcon}
          title={t("collection.empty")}
          description={t("collection.emptyHint")}
          className="rounded-lg border border-dashed border-border py-10"
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
          {collections.map((collection, index) => {
            const members = collection.memberIds.flatMap(
              (id) => getUser(id) ?? []
            )
            return (
              <li
                key={collection.id}
                className="min-w-0 rounded-lg border border-border bg-card p-5 text-card-foreground"
              >
                <div className="flex items-start justify-between">
                  <ToneIcon
                    icon={ICONS[index % ICONS.length]}
                    tone={TONES[index % TONES.length]}
                    size="lg"
                  />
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
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem
                        onClick={() => {
                          setEditing(collection)
                          setFormOpen(true)
                        }}
                      >
                        <PencilIcon aria-hidden="true" />
                        {t("actions.edit")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleting(collection)}
                      >
                        <Trash2Icon aria-hidden="true" />
                        {t("actions.delete")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <h3 className="mt-3.5 text-h4">{collection.name}</h3>
                <p className="mt-1 text-body-sm text-muted-foreground">
                  {collection.description}
                </p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="flex">
                    {members.map((user, position) => (
                      <UserAvatar
                        key={user.id}
                        user={user}
                        size="sm"
                        ringed
                        className={position > 0 ? "-ms-1.5" : undefined}
                      />
                    ))}
                  </span>
                  <span className="text-caption text-muted-foreground">
                    {t("resourceCount", { count: collection.resourceCount })}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <CollectionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        collection={editing}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("collection.deleteTitle", { name: lastDeleting?.name })}
        description={t("collection.deleteDescription")}
        onConfirm={onDelete}
        loading={remove.isPending}
      />
    </section>
  )
}
