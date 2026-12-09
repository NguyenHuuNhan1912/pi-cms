import { type RouteConfig, index, route } from "@react-router/dev/routes"

import { BASE_ROUTES, ROUTES } from "./shared/constants/routes.constant"

const COMING_SOON = "routes/dashboard/coming-soon/index.tsx"
const REDIRECT_TO_DASHBOARD = "routes/main/index.tsx"

export default [
  // Auth (guest only)
  route(ROUTES.AUTH.LOGIN, "routes/auth/login/index.tsx"),
  // OAuth redirect target: Google → Supabase → /auth/callback?code=…
  route(ROUTES.AUTH.CALLBACK, "routes/auth/callback/index.tsx"),

  // "/" redirects to the dashboard
  index(REDIRECT_TO_DASHBOARD),

  // App shell (signed in only): every screen lives under /dashboard
  route(ROUTES.DASHBOARD, "layouts/dashboard.layout.tsx", [
    // Overview
    index("routes/dashboard/index.tsx"),

    // Knowledge base
    route(ROUTES.SNIPPETS.BASE, "layouts/base-layout.tsx", { id: "snippets" }, [
      index("routes/dashboard/snippets/index.tsx", { id: "snippets-all" }),
      route(ROUTES.SNIPPETS.FAVORITES, "routes/dashboard/snippets/index.tsx", {
        id: "snippets-favorites",
      }),
      route(
        BASE_ROUTES.CREATE,
        "routes/dashboard/snippets/upsert-snippet/index.tsx",
        { id: "snippet-create" }
      ),
      route(
        BASE_ROUTES.DETAIL,
        "routes/dashboard/snippets/detail-snippet/index.tsx"
      ),
      route(
        BASE_ROUTES.EDIT,
        "routes/dashboard/snippets/upsert-snippet/index.tsx",
        { id: "snippet-edit" }
      ),
    ]),
    route(ROUTES.COMPONENTS, "routes/dashboard/base-components/index.tsx"),
    route(ROUTES.HELPERS, "routes/dashboard/helpers/index.tsx"),
    route(ROUTES.HOOKS, COMING_SOON, { id: "hooks" }),
    route(ROUTES.API_EXAMPLES, COMING_SOON, { id: "api-examples" }),
    route(ROUTES.TYPES, COMING_SOON, { id: "types" }),
    route(ROUTES.CONFIGURATION, COMING_SOON, { id: "configuration" }),
    route(ROUTES.TIPS, "layouts/base-layout.tsx", { id: "tips" }, [
      index("routes/dashboard/tips/index.tsx"),
      route(BASE_ROUTES.DETAIL, "routes/dashboard/tips/detail-tip/index.tsx"),
    ]),

    // Organization
    route(ROUTES.TAXONOMY.CATEGORIES, "routes/dashboard/taxonomy/index.tsx", {
      id: "categories",
    }),
    route(ROUTES.TAXONOMY.TAGS, "routes/dashboard/taxonomy/index.tsx", {
      id: "tags",
    }),
    route(ROUTES.TAXONOMY.COLLECTIONS, "routes/dashboard/taxonomy/index.tsx", {
      id: "collections",
    }),

    // System
    route(ROUTES.USERS, COMING_SOON, { id: "users" }),
    route(ROUTES.SETTINGS, "routes/dashboard/settings/index.tsx"),

    // Errors
    route(ROUTES.FORBIDDEN, "routes/dashboard/forbidden/index.tsx"),

    // 404 inside the app shell
    route("*", "routes/dashboard/not-found/index.tsx"),
  ]),

  // Any other URL outside /dashboard → back to the dashboard
  route("*", REDIRECT_TO_DASHBOARD, { id: "fallback" }),
] satisfies RouteConfig
