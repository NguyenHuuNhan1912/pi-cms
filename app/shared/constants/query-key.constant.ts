/** `QUERY_KEY.<DOMAIN>.<ACTION>` */
export const QUERY_KEY = {
  AUTH: {
    PROFILE: "auth-profile",
  },
  SNIPPET: {
    LIST: "snippet-list",
    DETAIL: "snippet-detail",
    RELATED: "snippet-related",
    SEARCH: "snippet-search",
  },
  COMPONENT: {
    LIST: "component-list",
    DETAIL: "component-detail",
  },
  HELPER: {
    LIST: "helper-list",
  },
  TIP: {
    LIST: "tip-list",
    DETAIL: "tip-detail",
  },
  TAXONOMY: {
    CATEGORIES: "taxonomy-categories",
    TAGS: "taxonomy-tags",
    COLLECTIONS: "taxonomy-collections",
  },
  DASHBOARD: {
    OVERVIEW: "dashboard-overview",
  },
} as const
