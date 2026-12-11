import {
  AnchorIcon,
  BoxIcon,
  BracesIcon,
  CodeXmlIcon,
  FolderIcon,
  GlobeIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LightbulbIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  TagIcon,
  UsersIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react"

import { PATHS } from "~/shared/constants/routes.constant"

export interface INavChild {
  /** i18n key under `nav.*`. */
  key: string
  to: string
  /** Match the path exactly (no nested routes). */
  end?: boolean
  /** Create / edit pages: hidden from read-only users. */
  adminOnly?: boolean
}

export interface INavItem {
  key: string
  to: string
  icon: LucideIcon
  /** Match the path exactly: needed for /dashboard, the parent of every page. */
  end?: boolean
  /** Count badge, shown when expanded. */
  count?: number
  children?: INavChild[]
}

export interface INavGroup {
  /** i18n key under `nav.groups.*`. */
  key: string
  items: INavItem[]
}

// TODO(assumption): counts come from the API once it exists.
export const NAV_GROUPS: INavGroup[] = [
  {
    key: "overview",
    items: [
      {
        key: "dashboard",
        to: PATHS.DASHBOARD,
        icon: LayoutDashboardIcon,
        end: true,
      },
    ],
  },
  {
    key: "knowledgeBase",
    items: [
      {
        key: "snippets",
        to: PATHS.SNIPPETS,
        icon: CodeXmlIcon,
        count: 248,
        children: [
          { key: "allSnippets", to: PATHS.SNIPPETS, end: true },
          { key: "favorites", to: PATHS.SNIPPET_FAVORITES },
          { key: "createNew", to: PATHS.SNIPPET_CREATE, adminOnly: true },
        ],
      },
      { key: "components", to: PATHS.COMPONENTS, icon: BoxIcon, count: 64 },
      { key: "helpers", to: PATHS.HELPERS, icon: WrenchIcon, count: 132 },
      { key: "hooks", to: PATHS.HOOKS, icon: AnchorIcon },
      { key: "apiExamples", to: PATHS.API_EXAMPLES, icon: GlobeIcon },
      { key: "types", to: PATHS.TYPES, icon: BracesIcon },
      {
        key: "configuration",
        to: PATHS.CONFIGURATION,
        icon: SlidersHorizontalIcon,
      },
      { key: "tips", to: PATHS.TIPS, icon: LightbulbIcon },
    ],
  },
  {
    key: "organization",
    items: [
      { key: "categories", to: PATHS.CATEGORIES, icon: FolderIcon },
      { key: "tags", to: PATHS.TAGS, icon: TagIcon },
      { key: "collections", to: PATHS.COLLECTIONS, icon: LayersIcon },
    ],
  },
  {
    key: "system",
    items: [
      { key: "users", to: PATHS.USERS, icon: UsersIcon },
      { key: "settings", to: PATHS.SETTINGS, icon: SettingsIcon },
    ],
  },
]

/** Whether `pathname` belongs to a nav item (exactly, when `end`). */
export function isNavItemActive(
  item: Pick<INavItem, "to" | "end">,
  pathname: string
) {
  if (pathname === item.to) return true
  return !item.end && pathname.startsWith(`${item.to}/`)
}

/** Breadcrumb section + page for a pathname: `PI-CMS › {section} › {page}`. */
export function getBreadcrumb(pathname: string) {
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (isNavItemActive(item, pathname)) {
        return {
          sectionKey: `nav.groups.${group.key}`,
          pageKey: `nav.${item.key}`,
          to: item.to,
        }
      }
    }
  }
  return null
}
