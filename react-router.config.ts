import type { Config } from "@react-router/dev/config"

export default {
  // SPA mode (same as hrm-cms-fe): theme, language and sidebar state live in
  // localStorage, so there is nothing to render on the server.
  ssr: false,
} satisfies Config
