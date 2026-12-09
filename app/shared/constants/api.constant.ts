/**
 * Endpoint URLs grouped per domain.
 * TODO(assumption): paths are guesses until the backend contract exists.
 */
export const API_SNIPPET = {
  LIST: "/snippets",
  DETAIL: (id: string) => `/snippets/${id}`,
  FAVORITE: (id: string) => `/snippets/${id}/favorite`,
  CHECK_SLUG: "/snippets/check-slug",
} as const

export const API_COMPONENT = {
  LIST: "/components",
  DETAIL: (id: string) => `/components/${id}`,
} as const

export const API_HELPER = {
  LIST: "/helpers",
} as const

export const API_TIP = {
  LIST: "/tips",
  DETAIL: (id: string) => `/tips/${id}`,
} as const

export const API_TAXONOMY = {
  CATEGORIES: "/categories",
  TAGS: "/tags",
  COLLECTIONS: "/collections",
} as const

export const API_DASHBOARD = {
  OVERVIEW: "/dashboard/overview",
} as const

export const API_SETTINGS = {
  WORKSPACE: "/settings/workspace",
  PROFILE: "/settings/profile",
} as const

/** Supabase Auth (GoTrue) endpoints, relative to `VITE_SUPABASE_URL`. */
export const API_AUTH = {
  /** `?grant_type=password` signs in, `?grant_type=refresh_token` refreshes. */
  TOKEN_URL: "auth/v1/token",
  LOGOUT_URL: "auth/v1/logout",
  USER_URL: "auth/v1/user",
} as const

export const AUTH_GRANT_TYPE = {
  PASSWORD: "password",
  REFRESH_TOKEN: "refresh_token",
} as const
