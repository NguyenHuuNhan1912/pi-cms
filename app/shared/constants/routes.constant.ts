/** Path segments used in `app/routes.ts`. */
export const BASE_ROUTES = {
  CREATE: "create",
  DETAIL: ":id",
  EDIT: ":id/edit",
} as const

/** Route segments. Everything except auth is nested under `/dashboard`. */
export const ROUTES = {
  HOME: "/",
  AUTH: {
    LOGIN: "auth/login",
    CALLBACK: "auth/callback",
  },
  DASHBOARD: "dashboard",
  SNIPPETS: {
    BASE: "snippets",
    FAVORITES: "favorites",
  },
  COMPONENTS: "components",
  HELPERS: "helpers",
  HOOKS: "hooks",
  API_EXAMPLES: "api-examples",
  TYPES: "types",
  CONFIGURATION: "configuration",
  TIPS: "tips",
  TAXONOMY: {
    CATEGORIES: "categories",
    TAGS: "tags",
    COLLECTIONS: "collections",
  },
  USERS: "users",
  SETTINGS: "settings",
  FORBIDDEN: "forbidden",
} as const

const DASHBOARD = `/${ROUTES.DASHBOARD}`

/** Absolute URLs for links and navigation. */
export const PATHS = {
  LOGIN: `/${ROUTES.AUTH.LOGIN}`,
  AUTH_CALLBACK: `/${ROUTES.AUTH.CALLBACK}`,
  DASHBOARD,
  SNIPPETS: `${DASHBOARD}/snippets`,
  SNIPPET_FAVORITES: `${DASHBOARD}/snippets/favorites`,
  SNIPPET_CREATE: `${DASHBOARD}/snippets/create`,
  SNIPPET_DETAIL: (id: string) => `${DASHBOARD}/snippets/${id}`,
  SNIPPET_EDIT: (id: string) => `${DASHBOARD}/snippets/${id}/edit`,
  COMPONENTS: `${DASHBOARD}/components`,
  HELPERS: `${DASHBOARD}/helpers`,
  HOOKS: `${DASHBOARD}/hooks`,
  API_EXAMPLES: `${DASHBOARD}/api-examples`,
  TYPES: `${DASHBOARD}/types`,
  CONFIGURATION: `${DASHBOARD}/configuration`,
  TIPS: `${DASHBOARD}/tips`,
  TIP_DETAIL: (id: string) => `${DASHBOARD}/tips/${id}`,
  CATEGORIES: `${DASHBOARD}/categories`,
  TAGS: `${DASHBOARD}/tags`,
  COLLECTIONS: `${DASHBOARD}/collections`,
  USERS: `${DASHBOARD}/users`,
  SETTINGS: `${DASHBOARD}/settings`,
  FORBIDDEN: `${DASHBOARD}/forbidden`,
} as const
