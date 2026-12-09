import { cn } from "~/lib/utils"
import {
  BoxIcon,
  CodeXmlIcon,
  CommandIcon,
  LightbulbIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react"
import { useEffect, type ComponentProps } from "react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router"

import { SectionCard } from "~/routes/dashboard/components/section-card"
import {
  ToneIcon,
  type TIconTone,
} from "~/routes/dashboard/components/tone-icon"
import { PATHS } from "~/shared/constants/routes.constant"
import { useUiStore } from "~/stores/ui.store"

interface IQuickAction {
  key: "newSnippet" | "newComponent" | "newHelper" | "writeTip"
  shortcut: string
  to: string
  icon: LucideIcon
  tone: TIconTone
}

// TODO(assumption): component/helper/tip have no create form yet, so they open their list pages.
const QUICK_ACTIONS: IQuickAction[] = [
  {
    key: "newSnippet",
    shortcut: "N",
    to: PATHS.SNIPPET_CREATE,
    icon: CodeXmlIcon,
    tone: "green",
  },
  {
    key: "newComponent",
    shortcut: "C",
    to: PATHS.COMPONENTS,
    icon: BoxIcon,
    tone: "info",
  },
  {
    key: "newHelper",
    shortcut: "H",
    to: PATHS.HELPERS,
    icon: WrenchIcon,
    tone: "violet",
  },
  {
    key: "writeTip",
    shortcut: "T",
    to: PATHS.TIPS,
    icon: LightbulbIcon,
    tone: "warning",
  },
]

/** True when a keystroke belongs to a text field, not to a page shortcut. */
const isTypingTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
    target.closest("[role=dialog],[role=menu],[role=listbox]") !== null
  )
}

function ShortcutKey({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-xs border border-border bg-card px-1.5 font-mono text-[11px] font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

/** Quick actions card; N / C / H / T work anywhere on the dashboard. */
export function QuickActions() {
  const { t } = useTranslation("dashboard")
  const navigate = useNavigate()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      if (useUiStore.getState().commandOpen || isTypingTarget(event.target))
        return
      const action = QUICK_ACTIONS.find(
        (item) => item.shortcut.toLowerCase() === event.key.toLowerCase()
      )
      if (!action) return
      event.preventDefault()
      navigate(action.to)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [navigate])

  return (
    <SectionCard
      headingId="dashboard-quick-actions"
      title={t("quickActions.title")}
      description={t("quickActions.description")}
    >
      <div className="px-3.5 pt-4 pb-3.5">
        <ul className="flex flex-col gap-0.5">
          {QUICK_ACTIONS.map((action) => (
            <li key={action.key}>
              <Link
                to={action.to}
                aria-keyshortcuts={action.shortcut}
                className="flex items-center gap-3 rounded-[10px] p-2.5 text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ToneIcon icon={action.icon} tone={action.tone} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-5 font-semibold">
                    {t(`quickActions.${action.key}`)}
                  </span>
                  <span className="block text-caption text-muted-foreground">
                    {t(`quickActions.${action.key}Hint`)}
                  </span>
                </span>
                <ShortcutKey
                  title={t("quickActions.shortcut", { key: action.shortcut })}
                >
                  {action.shortcut}
                </ShortcutKey>
              </Link>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-keyshortcuts="Meta+K Control+K"
          onClick={() => useUiStore.getState().setCommandOpen(true)}
          className="mt-3 flex w-full items-center gap-2.5 rounded-[10px] bg-muted p-3 text-start transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          <CommandIcon
            className="size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="flex-1 text-body-sm text-muted-foreground">
            {t("quickActions.search")}
          </span>
          <ShortcutKey>⌘K</ShortcutKey>
        </button>
      </div>
    </SectionCard>
  )
}
