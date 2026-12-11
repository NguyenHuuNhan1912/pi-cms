import { cn } from "~/lib/utils"
import {
  ChevronDownIcon,
  ChevronsUpDownIcon,
  PanelLeftCloseIcon,
} from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, NavLink, useLocation } from "react-router"

import { BrandMark } from "~/components/sidebar/brand-mark"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip"
import {
  isNavItemActive,
  NAV_GROUPS,
  type INavItem,
} from "~/helpers/layout.helper"
import { usePermission } from "~/hooks/use-permission"
import { MOCK_WORKSPACE } from "~/shared/constants/mock-common.constant"
import { PATHS } from "~/shared/constants/routes.constant"

const itemBase =
  "flex h-10 items-center gap-3 rounded-md text-sm leading-5 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring"
const itemOn = "bg-primary-soft font-semibold text-primary-soft-foreground"
const itemOff =
  "font-medium text-muted-foreground hover:bg-accent hover:text-foreground"

const CountBadge = ({ value }: { value: number }) => (
  <span className="inline-flex h-5 items-center rounded-sm bg-muted px-1.5 text-[11px] font-semibold text-muted-foreground">
    {value}
  </span>
)

interface INavEntryProps {
  item: INavItem
  collapsed: boolean
  onNavigate?: () => void
}

function NavEntry({ item, collapsed, onNavigate }: INavEntryProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { canManage } = usePermission()
  const [open, setOpen] = useState(true)
  const label = t(`nav.${item.key}`)
  const Icon = item.icon
  const isActive = isNavItemActive(item, pathname)
  // With a submenu the row wrapper paints the background, the link only the text
  const inRow = Boolean(item.children) && !collapsed
  const stateClass = inRow
    ? isActive
      ? "font-semibold text-primary-soft-foreground"
      : "font-medium text-muted-foreground"
    : isActive
      ? itemOn
      : itemOff

  const link = (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      aria-label={collapsed ? label : undefined}
      className={cn(
        itemBase,
        collapsed ? "mx-auto w-11 justify-center" : "px-3",
        stateClass,
        inRow && "flex-1 pe-1"
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden="true" />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {item.count !== undefined && !item.children && (
            <CountBadge value={item.count} />
          )}
        </>
      )}
    </NavLink>
  )

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger render={link} />
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    )
  }

  if (!item.children) return link

  return (
    <div className="flex flex-col gap-0.5">
      <div
        className={cn(
          "flex items-center rounded-md transition-colors",
          isActive ? "bg-primary-soft" : "hover:bg-accent"
        )}
      >
        {link}
        {item.count !== undefined && <CountBadge value={item.count} />}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={t("nav.toggleSubmenu", { name: label })}
          className={cn(
            "me-1 inline-flex size-7 shrink-0 items-center justify-center rounded-sm",
            isActive ? "text-primary-soft-foreground" : "text-muted-foreground"
          )}
        >
          <ChevronDownIcon
            className={cn("size-4 transition-transform", !open && "-rotate-90")}
            aria-hidden="true"
          />
        </button>
      </div>
      {open && (
        <div className="ms-[21px] mt-0.5 mb-1 flex flex-col gap-0.5 border-s border-border ps-2.5">
          {item.children
            .filter((child) => canManage || !child.adminOnly)
            .map((child) => (
              <NavLink
                key={child.key}
                to={child.to}
                end={child.end}
                onClick={onNavigate}
                className={({ isActive: childActive }) =>
                  cn(
                    "flex h-[34px] items-center gap-2.5 rounded-sm px-2.5 text-body-sm hover:bg-accent",
                    childActive
                      ? "font-semibold text-foreground"
                      : "font-medium text-muted-foreground"
                  )
                }
              >
                {({ isActive: childActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        childActive ? "bg-brand" : "bg-input"
                      )}
                    />
                    {t(`nav.${child.key}`)}
                  </>
                )}
              </NavLink>
            ))}
        </div>
      )}
    </div>
  )
}

interface IAppSidebarProps {
  collapsed?: boolean
  /** Hide the collapse toggle (tablet rail, mobile drawer). */
  hideToggle?: boolean
  onToggle?: () => void
  onNavigate?: () => void
  className?: string
}

/** Sidebar: 260 px expanded / 72 px collapsed rail. */
export function AppSidebar({
  collapsed = false,
  hideToggle,
  onToggle,
  onNavigate,
  className,
}: IAppSidebarProps) {
  const { t } = useTranslation()
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({})
  const collapseLabel = collapsed
    ? t("nav.expandSidebar")
    : t("nav.collapseSidebar")

  return (
    <nav
      aria-label={t("nav.mainNavigation")}
      className={cn(
        "flex h-full flex-col bg-sidebar text-sidebar-foreground",
        collapsed ? "w-sidebar-collapsed" : "w-sidebar",
        className
      )}
    >
      <div
        className={cn(
          "flex h-header shrink-0 items-center gap-3",
          collapsed ? "justify-center" : "px-5"
        )}
      >
        <Link
          to={PATHS.DASHBOARD}
          aria-label={t("nav.home")}
          onClick={onNavigate}
        >
          <BrandMark />
        </Link>
        {!collapsed && (
          <div className="flex min-w-0 flex-col">
            <span className="text-[15px] leading-5 font-bold tracking-[-0.01em]">
              {t("appName")}
            </span>
            <span className="text-caption text-muted-foreground">
              {t("appTagline")}
            </span>
          </div>
        )}
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col gap-4 overflow-y-auto py-3",
          collapsed ? "px-0" : "px-3"
        )}
      >
        {NAV_GROUPS.map((group) => {
          const closed = !collapsed && closedGroups[group.key]
          return (
            <div
              key={group.key}
              role="group"
              aria-label={t(`nav.groups.${group.key}`)}
              className="flex flex-col gap-0.5"
            >
              {collapsed ? (
                <div
                  aria-hidden="true"
                  className="mx-4 my-1.5 h-px bg-border"
                />
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setClosedGroups((value) => ({
                      ...value,
                      [group.key]: !value[group.key],
                    }))
                  }
                  aria-expanded={!closed}
                  className="mb-0.5 flex h-7 w-full items-center justify-between rounded-sm px-3 text-overline text-muted-foreground uppercase hover:bg-accent"
                >
                  {t(`nav.groups.${group.key}`)}
                  <ChevronDownIcon
                    className={cn(
                      "size-3.5 transition-transform",
                      closed && "-rotate-90"
                    )}
                    aria-hidden="true"
                  />
                </button>
              )}
              {!closed &&
                group.items.map((item) => (
                  <NavEntry
                    key={item.key}
                    item={item}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                ))}
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-2 border-t border-border p-3">
        {!collapsed && (
          <button
            type="button"
            aria-label={t("nav.switchWorkspace")}
            className="flex w-full items-center gap-2.5 rounded-[10px] border border-border p-2 text-start hover:bg-accent"
          >
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-[#004B50] text-xs font-bold text-[#C8FAD6]">
              {MOCK_WORKSPACE.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-sm font-semibold">
                {MOCK_WORKSPACE.name}
              </span>
              <span className="block truncate text-caption text-muted-foreground">
                {t("nav.workspaceMembers", { count: MOCK_WORKSPACE.members })}
              </span>
            </span>
            <ChevronsUpDownIcon
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </button>
        )}
        {!hideToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapseLabel}
            title={collapseLabel}
            className={cn(
              itemBase,
              itemOff,
              collapsed ? "mx-auto w-11 justify-center" : "w-full px-3"
            )}
          >
            <PanelLeftCloseIcon
              className={cn("size-[18px] shrink-0", collapsed && "rotate-180")}
              aria-hidden="true"
            />
            {!collapsed && <span>{t("nav.collapse")}</span>}
          </button>
        )}
      </div>
    </nav>
  )
}
