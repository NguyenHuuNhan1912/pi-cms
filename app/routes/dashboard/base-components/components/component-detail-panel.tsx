import { cn } from "~/lib/utils"
import dayjs from "dayjs"
import "dayjs/locale/vi"
import relativeTime from "dayjs/plugin/relativeTime"
import {
  CheckIcon,
  CopyIcon,
  PencilIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { forwardRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { CodeBlock } from "~/components/common/code-block"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { useCopy } from "~/hooks/use-copy"
import type {
  IBaseComponent,
  TComponentStability,
} from "~/shared/models/component.model"

import { ComponentStage } from "./component-preview"
import { FrameworkBadge } from "./framework-badge"
import { SegmentedTabs } from "./segmented-tabs"

dayjs.extend(relativeTime)

type TDetailTab = "preview" | "code" | "props"

const STABILITY_TONE: Record<
  TComponentStability,
  "success" | "warning" | "error"
> = {
  STABLE: "success",
  BETA: "warning",
  DEPRECATED: "error",
}

function PropsTable({ component }: { component: IBaseComponent }) {
  const { t } = useTranslation("components")
  if (!component.props.length) {
    return (
      <p className="rounded-[10px] border border-dashed border-input px-4 py-8 text-center text-body-sm text-muted-foreground">
        {t("detail.noProps")}
      </p>
    )
  }
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <Table className="text-body-sm">
        <TableHeader>
          <TableRow className="bg-muted hover:bg-muted">
            <TableHead className="h-9 px-3 text-xs leading-4 font-semibold text-muted-foreground">
              {t("detail.propsTable.name")}
            </TableHead>
            <TableHead className="h-9 px-3 text-xs leading-4 font-semibold text-muted-foreground">
              {t("detail.propsTable.type")}
            </TableHead>
            <TableHead className="h-9 px-3 text-xs leading-4 font-semibold text-muted-foreground">
              {t("detail.propsTable.default")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {component.props.map((prop) => (
            <TableRow
              key={prop.name}
              className="align-top hover:bg-transparent"
            >
              <TableCell className="px-3 py-2.5 align-top whitespace-normal">
                <span className="flex flex-wrap items-center gap-1.5">
                  <code className="font-mono text-[12.5px] font-semibold text-link">
                    {prop.name}
                  </code>
                  {prop.required && (
                    <Badge
                      color="error"
                      className="h-[18px] px-1.5 text-[10.5px]"
                    >
                      {t("detail.propsTable.required")}
                    </Badge>
                  )}
                </span>
                <span className="mt-0.5 block min-w-40 text-caption text-muted-foreground">
                  {prop.description}
                </span>
              </TableCell>
              <TableCell className="max-w-56 px-3 py-2.5 align-top whitespace-normal">
                <code className="font-mono text-[12px] break-words text-foreground">
                  {prop.type}
                </code>
              </TableCell>
              <TableCell className="px-3 py-2.5 align-top">
                <code className="font-mono text-[12px] text-muted-foreground">
                  {prop.defaultValue ?? "—"}
                </code>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

interface IComponentDetailPanelProps {
  component: IBaseComponent
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
  onCopied: () => void
  className?: string
}

/** Side panel for the selected card: meta, Preview / Code / Props, actions. */
export const ComponentDetailPanel = forwardRef<
  HTMLElement,
  IComponentDetailPanelProps
>(function ComponentDetailPanel(
  { component, onClose, onEdit, onDelete, onCopied, className },
  ref
) {
  const { t, i18n } = useTranslation("components")
  const { getUser } = useLookups()
  const [tab, setTab] = useState<TDetailTab>("preview")
  const { copied, copy } = useCopy()
  const lang = i18n.resolvedLanguage === "vi" ? "vi" : "en"
  const author = getUser(component.authorId)
  const updated = dayjs(component.updatedAt).locale(lang).fromNow()

  return (
    <section
      ref={ref}
      aria-labelledby="component-detail-title"
      className={cn(
        "min-w-0 scroll-mt-24 rounded-lg border border-border bg-card text-card-foreground",
        className
      )}
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5">
        <div className="min-w-0">
          <h2 id="component-detail-title" className="text-h4">
            {component.name}
          </h2>
          <p className="mt-1 text-body-sm break-words text-muted-foreground">
            {t("detail.meta", {
              path: component.filePath,
              time: updated,
              name: author?.name ?? "—",
            })}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
          aria-label={t("detail.close")}
          onClick={onClose}
        >
          <XIcon aria-hidden="true" />
        </Button>
      </div>
      <div className="flex min-w-0 flex-col gap-4 px-5 pt-4 pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <FrameworkBadge framework={component.framework} />
          <Badge className="font-mono text-[11.5px] font-medium">
            v{component.version}
          </Badge>
          <Badge color={STABILITY_TONE[component.stability]}>
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
            {t(`detail.stability.${component.stability.toLowerCase()}`)}
          </Badge>
        </div>

        <SegmentedTabs
          aria-label={t("detail.tabsLabel")}
          value={tab}
          onValueChange={setTab}
          items={[
            { value: "preview", label: t("detail.tabs.preview") },
            { value: "code", label: t("detail.tabs.code") },
            { value: "props", label: t("detail.tabs.props") },
          ]}
        />

        {tab === "preview" && (
          <>
            <ComponentStage kind={component.preview} />
            <CodeBlock
              code={component.code}
              language={component.language}
              fileName={component.filePath}
              maxHeight={420}
              onCopied={onCopied}
              className="rounded-lg"
            />
          </>
        )}
        {tab === "code" && (
          <CodeBlock
            code={component.code}
            language={component.language}
            fileName={component.filePath}
            lineNumbers
            onCopied={onCopied}
          />
        )}
        {tab === "props" && <PropsTable component={component} />}

        <div className="flex items-center gap-2">
          <Button
            className="flex-1"
            onClick={async () => {
              if (await copy(component.code)) onCopied()
            }}
          >
            {copied ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <CopyIcon aria-hidden="true" />
            )}
            {copied ? t("actions.copied") : t("copyComponent")}
            <span aria-live="polite" className="sr-only">
              {copied ? t("toast.copied") : ""}
            </span>
          </Button>
          <Button variant="outline" onClick={onEdit}>
            <PencilIcon aria-hidden="true" />
            {t("actions.edit")}
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={t("deleteComponent", { name: component.name })}
            onClick={onDelete}
          >
            <Trash2Icon aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  )
})
