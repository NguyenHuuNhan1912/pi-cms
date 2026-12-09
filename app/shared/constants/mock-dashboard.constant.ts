/**
 * Dashboard mock data until the PI-CMS overview endpoint exists.
 * TODO(assumption): stats, recent resources and the activity feed come from
 * one `GET /dashboard/overview` call.
 */
import dayjs from "dayjs"

import { PATHS } from "~/shared/constants/routes.constant"
import { ECodeLanguage, EResourceType } from "~/shared/enums/common.enum"
import type {
  IDashboardActivity,
  IDashboardOverview,
  IDashboardStat,
  IRecentResource,
} from "~/shared/models/dashboard.model"

const ago = (amount: number, unit: "minute" | "hour" | "day") =>
  dayjs().subtract(amount, unit).toISOString()

export const MOCK_DASHBOARD_STATS: IDashboardStat[] = [
  { key: "snippets", value: 248, delta: 12, period: "week" },
  { key: "components", value: 64, delta: 3, period: "week" },
  { key: "helpers", value: 132, delta: 7, period: "week" },
  { key: "categories", value: 18, delta: 1, period: "month" },
]

export const MOCK_RECENT_RESOURCES: IRecentResource[] = [
  {
    id: "r-use-intersection-observer",
    name: "useIntersectionObserver",
    type: EResourceType.Hook,
    language: ECodeLanguage.TypeScript,
    authorId: "u-thao",
    createdAt: ago(2, "hour"),
    to: PATHS.SNIPPET_DETAIL("s-use-intersection-observer"),
  },
  {
    id: "r-data-table",
    name: "DataTable",
    type: EResourceType.Component,
    language: ECodeLanguage.Tsx,
    authorId: "u-minh",
    createdAt: ago(5, "hour"),
    to: PATHS.COMPONENTS,
  },
  {
    id: "r-slugify",
    name: "slugify",
    type: EResourceType.Helper,
    language: ECodeLanguage.TypeScript,
    authorId: "u-linh",
    createdAt: ago(1, "day"),
    to: PATHS.SNIPPET_DETAIL("s-slugify"),
  },
  {
    id: "r-axios-refresh-interceptor",
    name: "axiosRefreshInterceptor",
    type: EResourceType.ApiExample,
    language: ECodeLanguage.TypeScript,
    authorId: "u-quang",
    createdAt: ago(1, "day"),
    to: PATHS.SNIPPET_DETAIL("s-axios-refresh-interceptor"),
  },
  {
    id: "r-tsconfig-base",
    name: "tsconfig.base.json",
    type: EResourceType.Configuration,
    language: ECodeLanguage.Json,
    authorId: "u-an",
    createdAt: ago(2, "day"),
    to: PATHS.SNIPPET_DETAIL("s-tsconfig-base"),
  },
  {
    id: "r-aspect-ratio",
    name: "Avoid layout shift with aspect-ratio",
    type: EResourceType.Tip,
    language: ECodeLanguage.Css,
    authorId: "u-linh",
    createdAt: ago(3, "day"),
    to: PATHS.TIPS,
  },
]

export const MOCK_DASHBOARD_ACTIVITIES: IDashboardActivity[] = [
  {
    id: "a-1",
    userId: "u-minh",
    action: "updated",
    target: "DataTable",
    detail: "Added column pinning and sticky header",
    createdAt: ago(32, "minute"),
    to: PATHS.COMPONENTS,
  },
  {
    id: "a-2",
    userId: "u-linh",
    action: "edited",
    target: "formatDate",
    detail: "Switched to Intl.RelativeTimeFormat",
    createdAt: ago(1, "hour"),
    to: PATHS.SNIPPET_DETAIL("s-format-date"),
  },
  {
    id: "a-3",
    userId: "u-quang",
    action: "published",
    target: "axiosRefreshInterceptor",
    detail: "Moved from draft after review",
    createdAt: ago(3, "hour"),
    to: PATHS.SNIPPET_DETAIL("s-axios-refresh-interceptor"),
  },
  {
    id: "a-4",
    userId: "u-thao",
    action: "tagged",
    target: "useLocalStorage",
    detail: "Added #ssr and #storage",
    createdAt: ago(1, "day"),
    to: PATHS.SNIPPET_DETAIL("s-use-local-storage"),
  },
  {
    id: "a-5",
    userId: "u-an",
    action: "created",
    target: "Testing",
    detail: "New category with 9 resources",
    createdAt: ago(2, "day"),
    to: PATHS.CATEGORIES,
  },
]

export const MOCK_DASHBOARD_OVERVIEW: IDashboardOverview = {
  weeklyChanges: 14,
  stats: MOCK_DASHBOARD_STATS,
  recentResources: MOCK_RECENT_RESOURCES,
  activities: MOCK_DASHBOARD_ACTIVITIES,
}
