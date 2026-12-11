import { cn } from "~/lib/utils"
import { PencilIcon, Trash2Icon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { CopyButton } from "~/components/common/copy-button"
import { Button } from "~/components/ui/button"
import type { IBaseComponent } from "~/shared/models/component.model"

import { ComponentPreview } from "./component-preview"
import { FrameworkBadge } from "./framework-badge"

interface IComponentCardProps {
  component: IBaseComponent
  selected: boolean
  onSelect: () => void
  /** Omitted for read-only users. */
  onEdit?: () => void
  onDelete?: () => void
  onCopied: () => void
}

/** Grid card: live preview, name + framework, description, actions. */
export function ComponentCard({
  component,
  selected,
  onSelect,
  onEdit,
  onDelete,
  onCopied,
}: IComponentCardProps) {
  const { t } = useTranslation("components")

  return (
    <article
      onClick={onSelect}
      className={cn(
        "flex cursor-pointer flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md",
        selected && "border-ring ring-3 ring-ring-soft"
      )}
    >
      <div className="flex h-[120px] items-center justify-center overflow-hidden border-b border-border bg-muted px-3">
        <ComponentPreview kind={component.preview} />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="min-w-0 text-h4 text-foreground">
            <button
              type="button"
              aria-pressed={selected}
              aria-label={t("selectItem", { name: component.name })}
              onClick={(event) => {
                event.stopPropagation()
                onSelect()
              }}
              className="truncate rounded-xs text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {component.name}
            </button>
          </h2>
          <FrameworkBadge framework={component.framework} />
        </div>
        <p className="text-body-sm text-muted-foreground">
          {component.description}
        </p>
      </div>
      <div
        className="flex items-center gap-1 border-t border-border ps-3 pe-2.5 pt-2 pb-2.5"
        onClick={(event) => event.stopPropagation()}
      >
        <CopyButton
          text={component.code}
          label={t("copyComponent")}
          variant="ghost"
          size="sm"
          onCopied={onCopied}
        />
        <span className="flex-1" />
        {onEdit && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={t("editItem", { name: component.name })}
            onClick={onEdit}
          >
            <PencilIcon aria-hidden="true" />
          </Button>
        )}
        {onDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive-text"
            aria-label={t("deleteItem", { name: component.name })}
            onClick={onDelete}
          >
            <Trash2Icon aria-hidden="true" />
          </Button>
        )}
      </div>
    </article>
  )
}
