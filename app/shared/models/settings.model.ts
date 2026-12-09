import type {
  ECodeLanguage,
  EUserRole,
  EVisibility,
} from "~/shared/enums/common.enum"

export interface IGeneralSettings {
  workspaceName: string
  /** Path after `pi-cms.dev/`. */
  workspaceSlug: string
  defaultLanguage: ECodeLanguage
  defaultVisibility: EVisibility
}

export type TDateFormat = "MMM D, YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD"

export interface IRegionalSettings {
  dateFormat: TDateFormat
  /** IANA time zone, e.g. `Asia/Ho_Chi_Minh`. */
  timeZone: string
}

export interface IProfileSettings {
  name: string
  initials: string
  avatarColor: string
  /** Data URL of an uploaded photo; initials are shown when empty. */
  avatarUrl?: string
  email: string
  role: EUserRole
  jobTitle: string
  bio: string
}

export type TNotificationKey =
  | "comments"
  | "snippetUpdates"
  | "reviewRequests"
  | "weeklyDigest"
  | "productUpdates"

export type TNotificationSettings = Record<TNotificationKey, boolean>

export interface ISettings {
  general: IGeneralSettings
  regional: IRegionalSettings
  profile: IProfileSettings
  notifications: TNotificationSettings
}

export type TProfilePayload = Pick<
  IProfileSettings,
  "name" | "jobTitle" | "bio" | "avatarUrl"
>
