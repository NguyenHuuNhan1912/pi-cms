import { PlusIcon, TagIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { FilterPanelCustom } from "~/components/customs/filter-panel-custom"
import { TableCustom } from "~/components/customs/table-custom"
import { Button } from "~/components/ui/button"
import {
  useTagList,
  useTagMutations,
} from "~/hooks/apis/use-taxonomy-manage-api"
import { usePermission } from "~/hooks/use-permission"
import { toast } from "~/lib/toast"
import { ConfirmDeleteDialog } from "~/routes/dashboard/taxonomy/components/confirm-delete-dialog"
import { TagFormDialog } from "~/routes/dashboard/taxonomy/components/tag-form-dialog"
import { getTagColumns } from "~/routes/dashboard/taxonomy/components/taxonomy-columns"
import type { ITaxonomyTag } from "~/shared/models/taxonomy.model"

/** Tags: free labels on snippets, many per snippet. */
export default function TagsPage() {
  const { t } = useTranslation("taxonomy")
  const { data: tags = [], isLoading } = useTagList()
  const { remove } = useTagMutations()
  const { canManage } = usePermission()

  const [keyword, setKeyword] = useState("")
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
  const max = Math.max(1, ...tags.map((item) => item.resourceCount))

  const openCreate = () => {
    setEditing(undefined)
    setFormOpen(true)
  }
  const openEdit = (tag: ITaxonomyTag) => {
    setEditing(tag)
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

  const columns = getTagColumns({
    t,
    max,
    onEdit: canManage ? openEdit : undefined,
    onDelete: canManage ? setDeleting : undefined,
  })

  const empty =
    tags.length === 0 ? (
      <EmptyState
        icon={TagIcon}
        title={t("tag.empty")}
        description={t("tag.emptyHint")}
        className="py-10"
      />
    ) : (
      <EmptyState
        title={t("tag.noMatch", { keyword })}
        description={t("noMatchHint")}
        className="py-10"
      />
    )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("tag.title")}
        description={t("tag.pageDescription")}
        actions={
          canManage && (
            <Button onClick={openCreate}>
              <PlusIcon aria-hidden="true" />
              {t("tag.new")}
            </Button>
          )
        }
      />

      <section
        aria-label={t("tag.title")}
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
              placeholder: t("tag.filter"),
              "aria-label": t("tag.filterLabel"),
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
                  {t("tag.summary", { count: filtered.length })}
                </span>
              ),
            },
          ]}
        />
        <TableCustom
          columns={columns}
          data={filtered}
          getRowId={(tag) => tag.id}
          loading={isLoading}
          size="sm"
          skeletonRows={8}
          empty={empty}
          className="border-t border-border"
          aria-label={t("tag.title")}
        />
      </section>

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
    </div>
  )
}
