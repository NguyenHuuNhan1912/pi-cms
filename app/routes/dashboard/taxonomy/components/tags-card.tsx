import { cn } from "~/lib/utils"
import { PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { Button } from "~/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import { Skeleton } from "~/components/ui/skeleton"
import { useTagMutations } from "~/hooks/apis/use-taxonomy-manage-api"
import { SectionCard } from "~/routes/dashboard/components/section-card"
import { ConfirmDeleteDialog } from "~/routes/dashboard/taxonomy/components/confirm-delete-dialog"
import { TagFormDialog } from "~/routes/dashboard/taxonomy/components/tag-form-dialog"
import type { ITaxonomyTag } from "~/shared/models/taxonomy.model"

const VISIBLE_COUNT = 8

const thClass =
  "px-4 py-2.5 text-start text-caption font-semibold whitespace-nowrap text-muted-foreground"

interface ITagsCardProps {
  tags: ITaxonomyTag[]
  isLoading: boolean
}

export function TagsCard({ tags, isLoading }: ITagsCardProps) {
  const { t } = useTranslation("taxonomy")
  const { remove } = useTagMutations()
  const [keyword, setKeyword] = useState("")
  const [expanded, setExpanded] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ITaxonomyTag>()
  const [deleting, setDeleting] = useState<ITaxonomyTag>()
  // Keeps the name in the dialog while it animates out
  const [lastDeleting, setLastDeleting] = useState<ITaxonomyTag>()
  if (deleting && deleting !== lastDeleting) setLastDeleting(deleting)

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase().replace(/^#/, "")
    return query ? tags.filter((tag) => tag.name.includes(query)) : tags
  }, [tags, keyword])
  const visible =
    expanded || keyword ? filtered : filtered.slice(0, VISIBLE_COUNT)

  const openCreate = () => {
    setEditing(undefined)
    setFormOpen(true)
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      await remove.mutateAsync(deleting.id)
      toast.success(t("tag.deleted", { name: deleting.name }))
      setDeleting(undefined)
    } catch {
      toast.error(t("saveFailed"))
    }
  }

  return (
    <SectionCard
      headingId="taxonomy-tags"
      title={t("tag.title")}
      description={t("tag.summary", { count: tags.length })}
      action={
        <Button size="sm" variant="outline" onClick={openCreate}>
          <PlusIcon aria-hidden="true" />
          {t("tag.new")}
        </Button>
      }
    >
      <div className="pt-4">
        <div className="px-4 pb-3">
          <InputGroup className="h-8">
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder={t("tag.filter")}
              aria-label={t("tag.filterLabel")}
            />
          </InputGroup>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm leading-5">
            <thead>
              <tr className="border-b border-border bg-muted">
                <th scope="col" className={thClass}>
                  {t("tag.column")}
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
              {isLoading
                ? Array.from({ length: VISIBLE_COUNT }, (_, index) => (
                    <tr
                      key={index}
                      className="border-b border-border last:border-0"
                    >
                      <td colSpan={3} className="px-4 py-2.5">
                        <Skeleton className="h-8 w-full" />
                      </td>
                    </tr>
                  ))
                : visible.map((tag) => (
                    <tr
                      key={tag.id}
                      className="border-b border-border transition-colors last:border-0 hover:bg-muted/50"
                    >
                      <td className="px-4 py-2.5 align-middle">
                        <span className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-muted px-2 text-[12.5px] font-medium">
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full"
                            style={{ background: tag.color }}
                          />
                          #{tag.name}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 align-middle text-body-sm">
                        {tag.resourceCount}
                      </td>
                      <td className="px-4 py-2.5 align-middle">
                        <div className="flex justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground"
                            aria-label={t("tag.editAria", { name: tag.name })}
                            onClick={() => {
                              setEditing(tag)
                              setFormOpen(true)
                            }}
                          >
                            <PencilIcon aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-destructive-text"
                            aria-label={t("tag.deleteAria", { name: tag.name })}
                            onClick={() => setDeleting(tag)}
                          >
                            <Trash2Icon aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-8 text-center text-body-sm text-muted-foreground"
                  >
                    {t("tag.noMatch", { keyword })}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {!keyword && filtered.length > VISIBLE_COUNT && (
          <div className="border-t border-border p-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded
                ? t("tag.showLess")
                : t("tag.showAll", { count: filtered.length })}
            </Button>
          </div>
        )}
      </div>

      <TagFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        tag={editing}
        tags={tags}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("tag.deleteTitle", { name: lastDeleting?.name })}
        description={t("tag.deleteDescription", {
          count: lastDeleting?.resourceCount ?? 0,
        })}
        onConfirm={onDelete}
        loading={remove.isPending}
      />
    </SectionCard>
  )
}
