/**
 * Tips & Tricks articles shown in the design.
 * TODO(assumption): replace with API data once the tips endpoint exists.
 */
import { ECodeLanguage, EResourceStatus } from "~/shared/enums/common.enum"
import type { ITip, ITipCategory } from "~/shared/models/tip.model"

export const MOCK_TIP_CATEGORIES: ITipCategory[] = [
  { id: "tc-react", name: "React", color: "#00B8D9" },
  { id: "tc-typescript", name: "TypeScript", color: "#006C9C" },
  { id: "tc-api", name: "API", color: "#FFAB00" },
  { id: "tc-css", name: "CSS", color: "#8E33FF" },
  { id: "tc-config", name: "Configuration", color: "#FF5630" },
  { id: "tc-tooling", name: "Tooling", color: "#919EAB" },
]

const base = {
  featured: false,
  myVote: null,
  createdAt: "2026-09-01T08:00:00Z",
} as const

export const MOCK_TIPS: ITip[] = [
  {
    ...base,
    id: "tip-index-keys",
    slug: "stop-using-array-index-as-react-keys",
    title: "Stop using array index as React keys",
    summary: "Why index keys break state on reorder, and what to use instead.",
    lead: "Index keys look harmless until a list is sorted, filtered or prepended. Then React reuses the wrong component state — inputs keep stale values and animations jump.",
    categoryId: "tc-react",
    tags: ["react", "performance", "lists"],
    readingMinutes: 4,
    authorId: "u-linh",
    status: EResourceStatus.Published,
    featured: true,
    readers: 86,
    helpfulYes: 24,
    helpfulNo: 2,
    createdAt: "2026-12-01T08:00:00Z",
    updatedAt: "2026-12-08T09:00:00Z",
    body: [
      { type: "heading", id: "what-goes-wrong", text: "What goes wrong" },
      {
        type: "paragraph",
        text: "React matches children between renders by `key`. With index keys, the item at position 0 is always “key 0”, even after you insert a new item at the top. The component instance — and any local state — stays at position 0 while the data moves.",
      },
      {
        type: "code",
        label: "avoid",
        language: ECodeLanguage.Tsx,
        fileName: "TodoList.tsx",
        code: `// Avoid: keys shift when the list is reordered
{todos.map((todo, index) => (
  <TodoItem key={index} todo={todo} />
))}`,
      },
      {
        type: "heading",
        id: "use-a-stable-identity",
        text: "Use a stable identity",
      },
      {
        type: "paragraph",
        text: "Give every item an id that travels with it: a database id, a slug, or a UUID created when the item is created.",
      },
      {
        type: "code",
        label: "prefer",
        language: ECodeLanguage.Tsx,
        fileName: "TodoList.tsx",
        code: `// Prefer: a stable id that travels with the item
{todos.map((todo) => (
  <TodoItem key={todo.id} todo={todo} />
))}`,
      },
      {
        type: "callout",
        tone: "info",
        title: "Generate ids at creation time",
        text: "If items arrive without ids, add one when you receive the data — never with `Math.random()` during render, or every render remounts the list.",
      },
      {
        type: "heading",
        id: "when-index-keys-are-fine",
        text: "When index keys are fine",
      },
      {
        type: "list",
        items: [
          "The list is static and never reordered or filtered.",
          "Items have no state, inputs or animations.",
          "The list is rendered once, for example a printed report.",
        ],
      },
    ],
  },
  {
    ...base,
    id: "tip-unknown-errors",
    slug: "narrow-unknown-errors-in-catch-blocks",
    title: "Narrow unknown errors in catch blocks",
    summary: "A tiny type guard that makes error handling type-safe.",
    lead: "Since TypeScript 4.4 a caught value is `unknown` under strict mode. Reaching for `error.message` without checking is the most common source of crashes in error handlers.",
    categoryId: "tc-typescript",
    tags: ["typescript", "errors"],
    readingMinutes: 3,
    authorId: "u-minh",
    status: EResourceStatus.Published,
    readers: 64,
    helpfulYes: 18,
    helpfulNo: 1,
    updatedAt: "2026-12-07T08:00:00Z",
    body: [
      { type: "heading", id: "the-problem", text: "The problem" },
      {
        type: "paragraph",
        text: "Anything can be thrown: strings, objects, even `undefined`. Accessing `.message` on those fails at runtime.",
      },
      {
        type: "code",
        label: "avoid",
        language: ECodeLanguage.TypeScript,
        fileName: "save.ts",
        code: `try {
  await save();
} catch (error) {
  toast.error(error.message); // 'error' is of type 'unknown'
}`,
      },
      { type: "heading", id: "a-type-guard", text: "A small type guard" },
      {
        type: "code",
        label: "prefer",
        language: ECodeLanguage.TypeScript,
        fileName: "errors.ts",
        code: `export const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

try {
  await save();
} catch (error) {
  toast.error(getErrorMessage(error));
}`,
      },
    ],
  },
  {
    ...base,
    id: "tip-abort-controller",
    slug: "cancel-stale-requests-with-abortcontroller",
    title: "Cancel stale requests with AbortController",
    summary: "Prevent race conditions when inputs change quickly.",
    lead: "When a search box fires a request per keystroke, responses can arrive out of order. Cancel the previous request instead of hoping the last one wins.",
    categoryId: "tc-api",
    tags: ["fetch", "api"],
    readingMinutes: 5,
    authorId: "u-quang",
    status: EResourceStatus.InReview,
    readers: 41,
    helpfulYes: 9,
    helpfulNo: 0,
    updatedAt: "2026-12-05T08:00:00Z",
    body: [
      { type: "heading", id: "race-conditions", text: "Race conditions" },
      {
        type: "paragraph",
        text: "A slow response for “re” can land after the fast response for “react” and overwrite the correct results.",
      },
      {
        type: "heading",
        id: "abort-in-cleanup",
        text: "Abort in the effect cleanup",
      },
      {
        type: "code",
        label: "prefer",
        language: ECodeLanguage.Tsx,
        fileName: "useSearch.ts",
        code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/search?q=\${query}\`, { signal: controller.signal })
    .then((res) => res.json())
    .then(setResults)
    .catch((error) => {
      if (error.name !== 'AbortError') throw error;
    });
  return () => controller.abort();
}, [query]);`,
      },
      {
        type: "callout",
        tone: "success",
        title: "TanStack Query does this for you",
        text: "Pass the `signal` from the query function context to `fetch` and stale requests are cancelled automatically.",
      },
    ],
  },
  {
    ...base,
    id: "tip-css-has",
    slug: "parent-aware-styling-with-css-has",
    title: "Parent-aware styling with CSS :has()",
    summary: "Style a card when it contains a checked input — no JS.",
    lead: "`:has()` finally lets a parent react to its children. Selected cards, invalid form groups and empty states no longer need extra classes from JavaScript.",
    categoryId: "tc-css",
    tags: ["css", "selectors"],
    readingMinutes: 3,
    authorId: "u-thao",
    status: EResourceStatus.Published,
    readers: 58,
    helpfulYes: 15,
    helpfulNo: 1,
    updatedAt: "2026-12-03T08:00:00Z",
    body: [
      { type: "heading", id: "selected-cards", text: "Selected cards" },
      {
        type: "code",
        language: ECodeLanguage.Css,
        fileName: "card.css",
        code: `.option-card:has(input:checked) {
  border-color: var(--ring);
  box-shadow: 0 0 0 3px var(--ring-soft);
}`,
      },
      { type: "heading", id: "browser-support", text: "Browser support" },
      {
        type: "paragraph",
        text: "Supported in every evergreen browser since late 2023. Tailwind exposes it as the `has-*` variant.",
      },
    ],
  },
  {
    ...base,
    id: "tip-env-zod",
    slug: "type-safe-environment-variables-with-zod",
    title: "Type-safe environment variables with zod",
    summary: "Fail fast at boot when a variable is missing.",
    lead: "A missing `VITE_API_URL` should break the build, not a user session. Parse the environment once with zod and import the typed result everywhere.",
    categoryId: "tc-config",
    tags: ["zod", "env"],
    readingMinutes: 6,
    authorId: "u-an",
    status: EResourceStatus.Draft,
    readers: 12,
    helpfulYes: 3,
    helpfulNo: 0,
    updatedAt: "2026-11-30T08:00:00Z",
    body: [
      { type: "heading", id: "parse-once", text: "Parse once at startup" },
      {
        type: "code",
        language: ECodeLanguage.TypeScript,
        fileName: "env.ts",
        code: `import { z } from 'zod';

const schema = z.object({
  VITE_API_URL: z.url(),
  VITE_SENTRY_DSN: z.string().optional(),
});

export const env = schema.parse(import.meta.env);`,
      },
      {
        type: "callout",
        tone: "warning",
        title: "Never expose secrets",
        text: "Only variables prefixed with `VITE_` reach the browser bundle. Keep API keys on the server.",
      },
    ],
  },
  {
    ...base,
    id: "tip-fixup-commits",
    slug: "fixup-commits-and-autosquash",
    title: "Fixup commits and autosquash",
    summary: "Keep PR history clean without interactive rebase pain.",
    lead: "Review feedback often means small fixes to earlier commits. `git commit --fixup` records the intent and `--autosquash` folds it in later.",
    categoryId: "tc-tooling",
    tags: ["git", "workflow"],
    readingMinutes: 4,
    authorId: "u-minh",
    status: EResourceStatus.Published,
    readers: 47,
    helpfulYes: 13,
    helpfulNo: 2,
    updatedAt: "2026-11-27T08:00:00Z",
    body: [
      { type: "heading", id: "record-the-fix", text: "Record the fix" },
      {
        type: "code",
        language: ECodeLanguage.Bash,
        code: `git add -p
git commit --fixup=<sha-of-the-commit-to-fix>`,
      },
      {
        type: "heading",
        id: "squash-before-merge",
        text: "Squash before merging",
      },
      {
        type: "code",
        language: ECodeLanguage.Bash,
        code: `git rebase --autosquash main
# or once, for every rebase:
git config --global rebase.autoSquash true`,
      },
    ],
  },
  {
    ...base,
    id: "tip-memoize-selectors",
    slug: "memoize-selectors-not-components",
    title: "Memoize selectors, not components",
    summary: "Where useMemo actually pays off in list-heavy screens.",
    lead: "Wrapping every component in `memo` adds comparison cost without fixing the real problem: derived data recomputed on every render.",
    categoryId: "tc-react",
    tags: ["react", "performance"],
    readingMinutes: 5,
    authorId: "u-duc",
    status: EResourceStatus.Archived,
    readers: 73,
    helpfulYes: 19,
    helpfulNo: 4,
    updatedAt: "2026-11-22T08:00:00Z",
    body: [
      { type: "heading", id: "derived-data", text: "Memoize derived data" },
      {
        type: "code",
        label: "prefer",
        language: ECodeLanguage.Tsx,
        fileName: "SnippetList.tsx",
        code: `const visible = useMemo(
  () => snippets.filter((item) => item.language === language),
  [snippets, language],
);`,
      },
      {
        type: "paragraph",
        text: "Archived: the React Compiler now handles most of these cases automatically.",
      },
    ],
  },
  {
    ...base,
    id: "tip-satisfies",
    slug: "use-satisfies-for-config-objects",
    title: "Use satisfies for config objects",
    summary: "Validate the shape without widening literal types.",
    lead: "`as const satisfies Config` keeps exact literal types for autocomplete while still checking the object against the expected shape.",
    categoryId: "tc-typescript",
    tags: ["typescript", "config"],
    readingMinutes: 3,
    authorId: "u-thao",
    status: EResourceStatus.Published,
    readers: 52,
    helpfulYes: 14,
    helpfulNo: 0,
    updatedAt: "2026-11-19T08:00:00Z",
    body: [
      { type: "heading", id: "keep-literals", text: "Keep the literal types" },
      {
        type: "code",
        language: ECodeLanguage.TypeScript,
        fileName: "routes.ts",
        code: `export const ROUTES = {
  home: '/',
  snippets: '/snippets',
} as const satisfies Record<string, \`/\${string}\`>;`,
      },
    ],
  },
  {
    ...base,
    id: "tip-container-queries",
    slug: "responsive-cards-with-container-queries",
    title: "Responsive cards with container queries",
    summary: "Let components adapt to their slot, not the viewport.",
    lead: "The same card sits in a 3-column grid and a narrow side panel. Container queries let it pick a layout based on the space it actually has.",
    categoryId: "tc-css",
    tags: ["css", "responsive"],
    readingMinutes: 4,
    authorId: "u-linh",
    status: EResourceStatus.Published,
    readers: 39,
    helpfulYes: 11,
    helpfulNo: 1,
    updatedAt: "2026-11-15T08:00:00Z",
    body: [
      {
        type: "heading",
        id: "declare-a-container",
        text: "Declare a container",
      },
      {
        type: "code",
        language: ECodeLanguage.Css,
        fileName: "card.css",
        code: `.card-slot { container-type: inline-size; }

@container (min-width: 420px) {
  .card { grid-template-columns: 120px 1fr; }
}`,
      },
    ],
  },
  {
    ...base,
    id: "tip-query-keys",
    slug: "structure-query-keys-like-urls",
    title: "Structure query keys like URLs",
    summary: "Predictable invalidation from list to detail.",
    lead: "Query keys that start broad and get specific — `['snippet-list', params]`, `['snippet-detail', id]` — make invalidation one line.",
    categoryId: "tc-api",
    tags: ["tanstack-query", "api"],
    readingMinutes: 4,
    authorId: "u-quang",
    status: EResourceStatus.Published,
    readers: 44,
    helpfulYes: 12,
    helpfulNo: 0,
    updatedAt: "2026-11-11T08:00:00Z",
    body: [
      {
        type: "heading",
        id: "broad-to-specific",
        text: "From broad to specific",
      },
      {
        type: "list",
        items: [
          "Start with the domain and the action: `snippet-list`.",
          "Append the params object last.",
          "Invalidate with the prefix to refresh every page at once.",
        ],
      },
    ],
  },
  {
    ...base,
    id: "tip-eslint-flat",
    slug: "migrate-to-eslint-flat-config",
    title: "Migrate to the ESLint flat config",
    summary: "One file, explicit plugins, no more cascading surprises.",
    lead: "`eslint.config.js` replaces `.eslintrc` and its cascading lookup. Plugins are imported like any module, so typos fail loudly.",
    categoryId: "tc-config",
    tags: ["eslint", "tooling"],
    readingMinutes: 6,
    authorId: "u-duc",
    status: EResourceStatus.InReview,
    readers: 18,
    helpfulYes: 4,
    helpfulNo: 1,
    updatedAt: "2026-11-06T08:00:00Z",
    body: [
      { type: "heading", id: "minimal-config", text: "A minimal config" },
      {
        type: "code",
        language: ECodeLanguage.JavaScript,
        fileName: "eslint.config.js",
        code: `import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(js.configs.recommended, ...tseslint.configs.strict);`,
      },
    ],
  },
  {
    ...base,
    id: "tip-use-optimistic",
    slug: "optimistic-ui-with-useoptimistic",
    title: "Optimistic UI with useOptimistic",
    summary: "Show the result instantly and roll back on failure.",
    lead: "React 19's `useOptimistic` shows the expected state while an action is pending and reverts automatically if it throws.",
    categoryId: "tc-react",
    tags: ["react", "forms"],
    readingMinutes: 5,
    authorId: "u-minh",
    status: EResourceStatus.Draft,
    readers: 6,
    helpfulYes: 1,
    helpfulNo: 0,
    updatedAt: "2026-11-02T08:00:00Z",
    body: [
      { type: "heading", id: "pending-state", text: "Pending state" },
      {
        type: "code",
        language: ECodeLanguage.Tsx,
        fileName: "FavoriteButton.tsx",
        code: `const [optimistic, setOptimistic] = useOptimistic(isFavorite);

async function toggle() {
  setOptimistic(!optimistic);
  await toggleFavorite(id);
}`,
      },
    ],
  },
  {
    ...base,
    id: "tip-vite-aliases",
    slug: "path-aliases-in-vite-and-typescript",
    title: "Path aliases in Vite and TypeScript",
    summary: "Keep `~/` imports working in the editor, tests and build.",
    lead: "Aliases must agree in three places: `tsconfig.json`, the bundler and the test runner. `vite-tsconfig-paths` makes tsconfig the single source of truth.",
    categoryId: "tc-tooling",
    tags: ["vite", "typescript"],
    readingMinutes: 3,
    authorId: "u-an",
    status: EResourceStatus.Draft,
    readers: 4,
    helpfulYes: 0,
    helpfulNo: 0,
    updatedAt: "2026-10-28T08:00:00Z",
    body: [
      { type: "heading", id: "single-source", text: "One source of truth" },
      {
        type: "code",
        language: ECodeLanguage.Json,
        fileName: "tsconfig.json",
        code: `{
  "compilerOptions": {
    "paths": { "~/*": ["./app/*"] }
  }
}`,
      },
    ],
  },
  {
    ...base,
    id: "tip-class-components",
    slug: "error-boundaries-without-class-components",
    title: "Error boundaries without class components",
    summary: "Route-level error elements replace most custom boundaries.",
    lead: "React Router's `ErrorBoundary` export catches render and loader errors per route, so a broken widget no longer blanks the whole app.",
    categoryId: "tc-react",
    tags: ["react", "errors"],
    readingMinutes: 4,
    authorId: "u-thao",
    status: EResourceStatus.Archived,
    readers: 29,
    helpfulYes: 7,
    helpfulNo: 1,
    updatedAt: "2026-10-20T08:00:00Z",
    body: [
      { type: "heading", id: "per-route", text: "Per-route boundaries" },
      {
        type: "paragraph",
        text: "Export `ErrorBoundary` from a route module and render a friendly fallback with a retry button.",
      },
    ],
  },
]
