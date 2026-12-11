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

/** Supabase database (PostgREST): `/rest/v1/<table>`. */
export const API_SUPABASE = {
  TABLE: (table: string) => `rest/v1/${table}`,
} as const

/** `public` tables of the knowledge base. */
export const SUPABASE_TABLE = {
  COLLECTIONS: "collections",
  CATEGORIES: "categories",
  SNIPPETS: "snippets",
  TAGS: "tags",
  SNIPPET_TAGS: "snippet_tags",
  /** Collection ↔ category links (many-to-many). */
  COLLECTION_CATEGORIES: "collection_categories",
} as const

/** Supabase Auth (GoTrue) endpoints, relative to `VITE_SUPABASE_URL`. */
export const API_AUTH = {
  /** `?grant_type=password` signs in, `?grant_type=refresh_token` refreshes. */
  TOKEN_URL: "auth/v1/token",
  /** Browser redirect to the OAuth provider (Google…), not an XHR. */
  AUTHORIZE_URL: "auth/v1/authorize",
  LOGOUT_URL: "auth/v1/logout",
  USER_URL: "auth/v1/user",
} as const

export const AUTH_GRANT_TYPE = {
  PASSWORD: "password",
  REFRESH_TOKEN: "refresh_token",
  /** Exchange the `?code=` of an OAuth redirect for a session. */
  PKCE: "pkce",
} as const

/** Providers enabled in Supabase → Authentication → Providers. */
export const OAUTH_PROVIDER = {
  GOOGLE: "google",
  GITHUB: "github",
} as const

export type TOAuthProvider =
  (typeof OAUTH_PROVIDER)[keyof typeof OAUTH_PROVIDER]

/** Brand names as shown in buttons and error messages. */
export const OAUTH_PROVIDER_LABEL: Record<TOAuthProvider, string> = {
  google: "Google",
  github: "GitHub",
}

export const isOAuthProvider = (value: unknown): value is TOAuthProvider =>
  Object.values(OAUTH_PROVIDER).includes(value as TOAuthProvider)
