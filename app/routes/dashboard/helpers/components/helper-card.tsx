import { cn } from "~/lib/utils"
import { ChevronDownIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { CodeBlock } from "~/components/common/code-block"
import { CopyButton } from "~/components/common/copy-button"
import {
  CategoryBadge,
  LanguageBadge,
  TagChip,
} from "~/components/common/resource-badges"
import { Button } from "~/components/ui/button"
import { commonHelper } from "~/helpers/common.helper"
import type { IHelper, IHelperCategory } from "~/shared/models/helper.model"

interface IHelperCardProps {
  helper: IHelper
  category?: IHelperCategory
  expanded: boolean
  onToggle: () => void
  onCopied: () => void
}

/** Helper row: name, badges, copies + copy, signature, code when expanded, tags. */
export function HelperCard({
  helper,
  category,
  expanded,
  onToggle,
  onCopied,
}: IHelperCardProps) {
  const { t, i18n } = useTranslation("helpers")
  const locale = i18n.resolvedLanguage === "vi" ? "vi-VN" : "en-US"
  const codeId = `helper-code-${helper.id}`

  return (
    <section
      aria-labelledby={`helper-${helper.id}`}
      className={cn(
        "min-w-0 rounded-lg border border-border bg-card p-5 text-card-foreground transition-shadow",
        expanded && "border-ring ring-3 ring-ring-soft"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-[1_1_360px]">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id={`helper-${helper.id}`}
              className="font-mono text-[15px] leading-[22px] font-semibold break-all"
            >
              {helper.name}
            </h2>
            <LanguageBadge language={helper.language} short />
            {category && (
              <CategoryBadge name={category.name} color={category.color} />
            )}
          </div>
          <p className="mt-1 text-body-sm text-muted-foreground">
            {helper.description}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="me-1.5 text-caption text-muted-foreground">
            {t("copies", {
              count: helper.copies,
              value: commonHelper.formatNumber(helper.copies, locale),
            })}
          </span>
          <CopyButton
            text={helper.code}
            label={t("copyHelper")}
            onCopied={onCopied}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-expanded={expanded}
            aria-controls={expanded ? codeId : undefined}
            aria-label={t(expanded ? "collapse" : "expand", {
              name: helper.name,
            })}
            onClick={onToggle}
          >
            <ChevronDownIcon
              aria-hidden="true"
              className={cn("transition-transform", expanded && "rotate-180")}
            />
          </Button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2.5 overflow-x-auto rounded-md bg-muted px-3 py-2">
        <span className="text-[10px] leading-4 font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          {t("sig")}
        </span>
        <code className="font-mono text-[12.5px] whitespace-nowrap text-foreground">
          <span className="font-semibold text-link">{helper.name}</span>
          {helper.signature}
        </code>
      </div>

      {expanded && (
        <div id={codeId} className="mt-3.5">
          <CodeBlock
            code={helper.code}
            language={helper.language}
            fileName={helper.fileName}
            onCopied={onCopied}
          />
        </div>
      )}

      {helper.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {helper.tags.map((tag) => (
            <TagChip key={tag} name={tag} />
          ))}
        </div>
      )}
    </section>
  )
}
