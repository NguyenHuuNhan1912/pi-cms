/** Path segments used in `app/routes.ts`. */
export const BASE_ROUTES = {
  CREATE: "create",
  DETAIL: ":id",
  EDIT: ":id/edit",
} as const

export const ROUTES = {
  HOME: "/",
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
} as const

/** Absolute URLs for links and navigation. */
export const PATHS = {
  DASHBOARD: "/dashboard",
  SNIPPETS: "/snippets",
  SNIPPET_FAVORITES: "/snippets/favorites",
  SNIPPET_CREATE: "/snippets/create",
  SNIPPET_DETAIL: (id: string) => `/snippets/${id}`,
  SNIPPET_EDIT: (id: string) => `/snippets/${id}/edit`,
  COMPONENTS: "/components",
  HELPERS: "/helpers",
  HOOKS: "/hooks",
  API_EXAMPLES: "/api-examples",
  TYPES: "/types",
  CONFIGURATION: "/configuration",
  TIPS: "/tips",
  TIP_DETAIL: (id: string) => `/tips/${id}`,
  CATEGORIES: "/categories",
  TAGS: "/tags",
  COLLECTIONS: "/collections",
  USERS: "/users",
  SETTINGS: "/settings",
} as const
