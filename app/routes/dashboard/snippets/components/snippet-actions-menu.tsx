import { cn } from "~/lib/utils"
import {
  CodeIcon,
  CopyIcon,
  EllipsisIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"
import type { KeyboardEvent } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import type { ISnippet } from "~/shared/models/snippet.model"

import { isTypingTarget } from "../utils"
import type { ISnippetActions } from "./use-snippet-actions"

const IS_MAC =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.userAgent)
const MOD = IS_MAC ? "⌘" : "Ctrl+"

export const SNIPPET_SHORTCUTS = {
  view: "↵",
  edit: "E",
  duplicate: `${MOD}D`,
  copyCode: `${MOD}C`,
  delete: "⌫",
} as const

/**
 * Keyboard shortcuts on a focused row/card, matching the menu hints:
 * ↵ view · E edit · ⌘D duplicate · ⌘C copy code · ⌫/Delete delete.
 */
export function handleSnippetShortcut(
  event: KeyboardEvent<HTMLElement>,
  snippet: ISnippet,
  actions: ISnippetActions
) {
  if (event.target !== event.currentTarget || isTypingTarget(event.target))
    return
  const mod = event.metaKey || event.ctrlKey
  const key = event.key.toLowerCase()
  const run = (action: () => void) => {
    event.preventDefault()
    action()
  }
  if (key === "enter") run(() => actions.view(snippet))
  else if (key === "c" && mod) run(() => actions.copyCode(snippet))
  else if (!actions.canManage) return
  else if (key === "e" && !mod) run(() => actions.edit(snippet))
  else if (key === "d" && mod) run(() => actions.duplicate(snippet))
  else if (key === "backspace" || key === "delete")
    run(() => actions.requestDelete(snippet))
}

interface ISnippetActionsMenuProps {
  snippet: ISnippet
  actions: ISnippetActions
  /** Hide View when already on the detail page. */
  hideView?: boolean
  triggerVariant?: "ghost" | "outline"
  triggerSize?: "icon-sm" | "icon"
  className?: string
}

/** "More actions" menu: View ↵ · Edit E · Duplicate ⌘D · Copy code ⌘C · Delete ⌫. */
export function SnippetActionsMenu({
  snippet,
  actions,
  hideView,
  triggerVariant = "ghost",
  triggerSize = "icon-sm",
  className,
}: ISnippetActionsMenuProps) {
  const { t } = useTranslation("snippets")
  const items = [
    !hideView && {
      key: "view",
      icon: EyeIcon,
      label: t("common:actions.view"),
      shortcut: SNIPPET_SHORTCUTS.view,
      onClick: () => actions.view(snippet),
    },
    actions.canManage && {
      key: "edit",
      icon: PencilIcon,
      label: t("common:actions.edit"),
      shortcut: SNIPPET_SHORTCUTS.edit,
      onClick: () => actions.edit(snippet),
    },
    actions.canManage && {
      key: "duplicate",
      icon: CopyIcon,
      label: t("common:actions.duplicate"),
      shortcut: SNIPPET_SHORTCUTS.duplicate,
      onClick: () => actions.duplicate(snippet),
    },
    {
      key: "copy",
      icon: CodeIcon,
      label: t("common:actions.copyCode"),
      shortcut: SNIPPET_SHORTCUTS.copyCode,
      onClick: () => actions.copyCode(snippet),
    },
  ].filter(Boolean) as {
    key: string
    icon: typeof EyeIcon
    label: string
    shortcut: string
    onClick: () => void
  }[]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant={triggerVariant}
            size={triggerSize}
            aria-label={t("list.moreActionsFor", { name: snippet.name })}
            className={cn(
              triggerVariant === "ghost" && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <EllipsisIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-[200px] rounded-[10px] shadow-lg"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 pt-1.5 pb-1 text-xs font-semibold">
            {t("common:table.actions")}
          </DropdownMenuLabel>
          {items.map((item) => (
            <DropdownMenuItem
              key={item.key}
              onClick={item.onClick}
              className="min-h-8"
            >
              <item.icon aria-hidden="true" />
              <span>{item.label}</span>
              <MenuShortcut>{item.shortcut}</MenuShortcut>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {actions.canManage && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => actions.requestDelete(snippet)}
              className="min-h-8"
            >
              <Trash2Icon aria-hidden="true" />
              <span>{t("common:actions.delete")}</span>
              <MenuShortcut>{SNIPPET_SHORTCUTS.delete}</MenuShortcut>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MenuShortcut({ children }: { children: string }) {
  return (
    <span className="ms-auto font-mono text-[11px] text-muted-foreground">
      {children}
    </span>
  )
}
