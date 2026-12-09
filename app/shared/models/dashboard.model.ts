import type { ECodeLanguage, EResourceType } from "~/shared/enums/common.enum"

export type TDashboardStatKey =
  "snippets" | "components" | "helpers" | "categories"

export interface IDashboardStat {
  key: TDashboardStatKey
  value: number
  /** Items added during `period`. */
  delta: number
  period: "week" | "month"
}

export interface IRecentResource {
  id: string
  name: string
  type: EResourceType
  language: ECodeLanguage
  authorId: string
  createdAt: string
  /** Where the row links to. */
  to: string
}

export type TActivityAction =
  "updated" | "edited" | "published" | "tagged" | "created"

export interface IDashboardActivity {
  id: string
  userId: string
  action: TActivityAction
  /** Resource or category name. */
  target: string
  /** Short summary of the change (content, not translated). */
  detail: string
  createdAt: string
  to: string
}

export interface IDashboardOverview {
  /** Resources added or updated this week. */
  weeklyChanges: number
  stats: IDashboardStat[]
  recentResources: IRecentResource[]
  activities: IDashboardActivity[]
}
