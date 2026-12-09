/**
 * Shared mock data used until the PI-CMS API exists.
 * TODO(assumption): replace with API data once endpoints are available.
 */
import { EUserRole } from "~/shared/enums/common.enum"
import type { IUser } from "~/shared/models/common.model"
import type {
  ICategory,
  ICollection,
  ITag,
} from "~/shared/models/taxonomy.model"

export const MOCK_USERS: IUser[] = [
  {
    id: "u-linh",
    name: "Nguyen Huu Nhan",
    initials: "HN",
    email: "nhan.nguyen@pi-cms.dev",
    avatarColor: "#00A76F",
    role: EUserRole.Admin,
    jobTitle: "Senior Frontend Engineer",
  },
  {
    id: "u-minh",
    name: "Minh Tran",
    initials: "MT",
    email: "minh.tran@pi-cms.dev",
    avatarColor: "#8E33FF",
    role: EUserRole.Editor,
    jobTitle: "Frontend Engineer",
  },
  {
    id: "u-thao",
    name: "Thao Nguyen",
    initials: "TN",
    email: "thao.nguyen@pi-cms.dev",
    avatarColor: "#FFAB00",
    role: EUserRole.Editor,
    jobTitle: "Frontend Engineer",
  },
  {
    id: "u-quang",
    name: "Quang Le",
    initials: "QL",
    email: "quang.le@pi-cms.dev",
    avatarColor: "#00B8D9",
    role: EUserRole.Editor,
    jobTitle: "Full-stack Engineer",
  },
  {
    id: "u-an",
    name: "An Vo",
    initials: "AV",
    email: "an.vo@pi-cms.dev",
    avatarColor: "#FF5630",
    role: EUserRole.Viewer,
    jobTitle: "QA Engineer",
  },
  {
    id: "u-duc",
    name: "Duc Hoang",
    initials: "DH",
    email: "duc.hoang@pi-cms.dev",
    avatarColor: "#007867",
    role: EUserRole.Viewer,
    jobTitle: "Frontend Engineer",
  },
]

/** The signed-in user. */
export const MOCK_CURRENT_USER = MOCK_USERS[0]

export const MOCK_WORKSPACE = {
  name: "Frontend Guild",
  initials: "FG",
  slug: "frontend-guild",
  members: 12,
}

export const MOCK_CATEGORIES: ICategory[] = [
  {
    id: "c-hooks",
    name: "Hooks",
    slug: "hooks",
    description: "Custom React hooks",
    color: "#00A76F",
    resourceCount: 42,
  },
  {
    id: "c-ui",
    name: "UI Components",
    slug: "ui-components",
    description: "Base and composite components",
    color: "#007867",
    resourceCount: 64,
  },
  {
    id: "c-formatters",
    name: "Formatters",
    slug: "formatters",
    description: "Numbers, dates, currency",
    color: "#00B8D9",
    resourceCount: 28,
  },
  {
    id: "c-network",
    name: "Network",
    slug: "network",
    description: "Fetch, retry, interceptors",
    color: "#FFAB00",
    resourceCount: 24,
  },
  {
    id: "c-async",
    name: "Async",
    slug: "async",
    description: "Timing, promises, queues",
    color: "#8E33FF",
    resourceCount: 19,
  },
  {
    id: "c-objects",
    name: "Objects",
    slug: "objects",
    description: "Clone, merge, pick, omit",
    color: "#919EAB",
    resourceCount: 17,
  },
  {
    id: "c-config",
    name: "Configuration",
    slug: "configuration",
    description: "tsconfig, ESLint, Vite presets",
    color: "#FF5630",
    resourceCount: 12,
  },
  {
    id: "c-testing",
    name: "Testing",
    slug: "testing",
    description: "Mocks, fixtures, test utils",
    color: "#006C9C",
    resourceCount: 9,
  },
]

export const MOCK_TAGS: ITag[] = [
  { id: "t-typescript", name: "typescript", resourceCount: 120 },
  { id: "t-react", name: "react", resourceCount: 86 },
  { id: "t-hooks", name: "hooks", resourceCount: 42 },
  { id: "t-performance", name: "performance", resourceCount: 31 },
  { id: "t-api", name: "api", resourceCount: 27 },
  { id: "t-css", name: "css", resourceCount: 22 },
  { id: "t-i18n", name: "i18n", resourceCount: 14 },
  { id: "t-testing", name: "testing", resourceCount: 9 },
  { id: "t-input", name: "input", resourceCount: 8 },
  { id: "t-storage", name: "storage", resourceCount: 7 },
  { id: "t-ssr", name: "ssr", resourceCount: 6 },
  { id: "t-timing", name: "timing", resourceCount: 6 },
  { id: "t-date", name: "date", resourceCount: 5 },
  { id: "t-object", name: "object", resourceCount: 5 },
  { id: "t-scroll", name: "scroll", resourceCount: 4 },
  { id: "t-perf-budget", name: "perf-budget", resourceCount: 4 },
]

export const MOCK_COLLECTIONS: ICollection[] = [
  {
    id: "col-onboarding",
    name: "Onboarding essentials",
    description: "Everything a new teammate copies in week one.",
    memberIds: ["u-linh", "u-minh", "u-an"],
    resourceCount: 24,
  },
  {
    id: "col-forms",
    name: "Form toolkit",
    description: "Inputs, validation helpers and form hooks.",
    memberIds: ["u-thao", "u-quang"],
    resourceCount: 16,
  },
  {
    id: "col-data",
    name: "Data fetching patterns",
    description: "Retry, cancel, cache and paginate requests.",
    memberIds: ["u-quang", "u-duc", "u-minh"],
    resourceCount: 12,
  },
]
