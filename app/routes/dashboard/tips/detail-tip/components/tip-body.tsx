import { cn } from "~/lib/utils"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  InfoIcon,
  XCircleIcon,
} from "lucide-react"
import { Fragment, type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { CodeBlock } from "~/components/common/code-block"
import { Badge } from "~/components/ui/badge"
import type { TTipBlock } from "~/shared/models/tip.model"

/** Turns `backtick` spans into inline code; everything else stays text. */
export function renderInline(text: string): ReactNode {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
      <code
        key={index}
        className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[12.5px] text-foreground"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    )
  )
}

const CALLOUT = {
  info: { icon: InfoIcon, box: "bg-info-bg", fg: "text-info-fg" },
  warning: {
    icon: AlertTriangleIcon,
    box: "bg-warning-bg",
    fg: "text-warning-fg",
  },
  success: {
    icon: CheckCircle2Icon,
    box: "bg-success-bg",
    fg: "text-success-fg",
  },
} as const

function Block({ block }: { block: TTipBlock }) {
  const { t } = useTranslation("tips")

  switch (block.type) {
    case "heading":
      return (
        <h2
          id={block.id}
          className="mt-4 scroll-mt-24 text-h2 font-semibold tracking-[-0.01em] text-foreground"
        >
          {block.text}
        </h2>
      )
    case "paragraph":
      return (
        <p className="text-body-lg text-foreground">
          {renderInline(block.text)}
        </p>
      )
    case "list": {
      const List = block.ordered ? "ol" : "ul"
      return (
        <List
          className={cn(
            "flex flex-col gap-2 ps-[22px] text-base leading-[26px] text-foreground",
            block.ordered ? "list-decimal" : "list-disc"
          )}
        >
          {block.items.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </List>
      )
    }
    case "callout": {
      const tone = CALLOUT[block.tone]
      const Icon = tone.icon
      return (
        <div
          role="note"
          className={cn("flex gap-3 rounded-[10px] px-4 py-3.5", tone.box)}
        >
          <span className={cn("flex pt-0.5", tone.fg)}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className={cn("text-sm leading-5 font-semibold", tone.fg)}>
              {block.title}
            </p>
            <p className="mt-0.5 text-body-sm text-foreground">
              {renderInline(block.text)}
            </p>
          </div>
        </div>
      )
    }
    case "code": {
      const code = (
        <CodeBlock
          code={block.code}
          language={block.language}
          fileName={block.fileName}
          lineNumbers={false}
        />
      )
      if (!block.label) return code
      const avoid = block.label === "avoid"
      return (
        <figure className="flex min-w-0 flex-col gap-2">
          <figcaption>
            <Badge color={avoid ? "error" : "success"}>
              {avoid ? (
                <XCircleIcon aria-hidden="true" />
              ) : (
                <CheckCircle2Icon aria-hidden="true" />
              )}
              {t(avoid ? "article.avoid" : "article.prefer")}
            </Badge>
          </figcaption>
          {code}
        </figure>
      )
    }
  }
}

/** Renders the structured article body. */
export function TipBody({ blocks }: { blocks: TTipBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </>
  )
}
