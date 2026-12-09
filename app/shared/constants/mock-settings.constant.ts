/**
 * Settings mock data until the settings endpoints exist.
 * TODO(assumption): workspace settings are shared, profile + notifications are per user.
 */
import {
  MOCK_CURRENT_USER,
  MOCK_WORKSPACE,
} from "~/shared/constants/mock-common.constant"
import { ECodeLanguage, EVisibility } from "~/shared/enums/common.enum"
import type { ISettings, TDateFormat } from "~/shared/models/settings.model"

export const MOCK_SETTINGS: ISettings = {
  general: {
    workspaceName: MOCK_WORKSPACE.name,
    workspaceSlug: MOCK_WORKSPACE.slug,
    defaultLanguage: ECodeLanguage.TypeScript,
    defaultVisibility: EVisibility.Team,
  },
  regional: {
    dateFormat: "MMM D, YYYY",
    timeZone: "Asia/Ho_Chi_Minh",
  },
  profile: {
    name: MOCK_CURRENT_USER.name,
    initials: MOCK_CURRENT_USER.initials,
    avatarColor: MOCK_CURRENT_USER.avatarColor,
    email: MOCK_CURRENT_USER.email,
    role: MOCK_CURRENT_USER.role,
    jobTitle: MOCK_CURRENT_USER.jobTitle,
    bio: "Building the design system and data-table components. Ask me about TanStack Table.",
  },
  notifications: {
    comments: true,
    snippetUpdates: true,
    reviewRequests: true,
    weeklyDigest: false,
    productUpdates: false,
  },
}

export const DATE_FORMAT_OPTIONS: TDateFormat[] = [
  "MMM D, YYYY",
  "DD/MM/YYYY",
  "YYYY-MM-DD",
]

/** `label` is the city name shown after the GMT offset. */
export const TIME_ZONE_OPTIONS = [
  { value: "Asia/Ho_Chi_Minh", offset: "+07:00", label: "Ho Chi Minh City" },
  { value: "Asia/Bangkok", offset: "+07:00", label: "Bangkok" },
  { value: "Asia/Singapore", offset: "+08:00", label: "Singapore" },
  { value: "Asia/Tokyo", offset: "+09:00", label: "Tokyo" },
  { value: "Europe/London", offset: "+00:00", label: "London" },
  { value: "America/New_York", offset: "-05:00", label: "New York" },
] as const

/** Code font sizes offered in Settings › Appearance (px). */
export const CODE_FONT_SIZE_OPTIONS = [12, 13, 14, 15, 16] as const
