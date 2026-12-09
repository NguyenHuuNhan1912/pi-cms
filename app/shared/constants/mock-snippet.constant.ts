/**
 * Snippets shown in the design.
 * TODO(assumption): replace with API data once the snippets endpoint exists.
 */
import {
  ECodeLanguage,
  EResourceStatus,
  EVisibility,
} from "~/shared/enums/common.enum"
import type { ISnippet } from "~/shared/models/snippet.model"

const USE_DEBOUNCE = `import { useEffect, useState } from 'react';

/**
 * Returns \`value\` only after it has stopped changing
 * for \`delay\` ms. Ideal for search inputs and autosave.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`

const USE_DEBOUNCE_USAGE = `const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query, 400);

useEffect(() => {
  if (debouncedQuery) searchSnippets(debouncedQuery);
}, [debouncedQuery]);`

const FORMAT_CURRENCY = `export const formatCurrency = (
  value: number,
  locale = 'vi-VN',
  currency = 'VND',
): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);

formatCurrency(1250000); // "1.250.000 ₫"`

const DEEP_CLONE = `export function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);

  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  for (const key of Reflect.ownKeys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}`

const USE_LOCAL_STORAGE = `import { useCallback, useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : initial;
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  const remove = useCallback(() => window.localStorage.removeItem(key), [key]);
  return [value, setValue, remove] as const;
}`

const DEBOUNCE = `export function debounce(fn, wait = 300) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  debounced.flush = (...args) => {
    clearTimeout(timer);
    fn(...args);
  };
  return debounced;
}`

const THROTTLE = `export function throttle(fn, interval = 200) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn(...args);
    }
  };
}`

const FORMAT_DATE = `const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function formatDate(date: Date, locale = 'en-US'): string {
  const diffDays = Math.round((date.getTime() - Date.now()) / 86_400_000);
  if (Math.abs(diffDays) < 7) return rtf.format(diffDays, 'day');
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
}`

const FETCH_WITH_RETRY = `export async function fetchWithRetry(
  input: RequestInfo,
  init?: RequestInit,
  retries = 3,
  backoff = 300,
): Promise<Response> {
  try {
    const response = await fetch(input, init);
    if (!response.ok && retries > 0) throw new Error(response.statusText);
    return response;
  } catch (error) {
    if (retries === 0) throw error;
    await new Promise((resolve) => setTimeout(resolve, backoff));
    return fetchWithRetry(input, init, retries - 1, backoff * 2);
  }
}`

const USE_THROTTLE = `import { useEffect, useRef, useState } from 'react';

export function useThrottle<T>(value: T, interval = 200): T {
  const [throttled, setThrottled] = useState(value);
  const last = useRef(Date.now());

  useEffect(() => {
    const wait = interval - (Date.now() - last.current);
    const id = setTimeout(() => {
      last.current = Date.now();
      setThrottled(value);
    }, Math.max(wait, 0));
    return () => clearTimeout(id);
  }, [value, interval]);

  return throttled;
}`

const USE_THROTTLE_USAGE = `const scrollY = useScrollPosition();
const throttledY = useThrottle(scrollY, 100);
const showBackToTop = throttledY > 600;`

const USE_INTERSECTION_OBSERVER = `import { useEffect, useRef, useState } from 'react';

export function useIntersectionObserver<T extends Element>(
  options: IntersectionObserverInit = { threshold: 0.1 },
) {
  const ref = useRef<T>(null);
  const [entry, setEntry] = useState<IntersectionObserverEntry>();

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([next]) => setEntry(next), options);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [options]);

  return { ref, entry, isVisible: !!entry?.isIntersecting };
}`

const CN = `import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}`

const AXIOS_REFRESH = `axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      await authService.refreshToken();
      return axiosClient(original);
    }
    return Promise.reject(error);
  },
);`

const TSCONFIG_BASE = `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "paths": { "~/*": ["./src/*"] }
  }
}`

const ASPECT_RATIO = `.media {
  aspect-ratio: 16 / 9;
  width: 100%;
  object-fit: cover;
  background: var(--muted);
}`

const SLUGIFY = `export const slugify = (input: string): string =>
  input
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');`

const history = (authorId: string, updatedAt: string, versions = 1) =>
  Array.from({ length: versions }, (_, index) => ({
    version: versions - index,
    authorId,
    summary: index === 0 ? "Latest revision" : `Revision ${versions - index}`,
    updatedAt,
  }))

export const MOCK_SNIPPETS: ISnippet[] = [
  {
    id: "s-use-debounce",
    slug: "use-debounce",
    name: "useDebounce",
    description:
      "React hook that returns a value only after it has stopped changing for a given delay. Use it to avoid firing a request on every keystroke.",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-hooks",
    tags: ["react", "performance", "input"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Team,
    authorId: "u-thao",
    fileName: "hooks/useDebounce.ts",
    code: USE_DEBOUNCE,
    usage: {
      description:
        "Debounce a search box so the API is called once the user pauses typing.",
      fileName: "SearchBar.tsx",
      language: ECodeLanguage.Tsx,
      code: USE_DEBOUNCE_USAGE,
    },
    notes: [
      "Pick 250–400 ms for text input; shorter delays feel snappier but save fewer requests.",
      "The timer resets whenever `value` or `delay` changes, and is cleared on unmount.",
      "Need leading-edge behaviour? Use `debounce` from Common Helpers with `leading: true`.",
    ],
    framework: "React 18+",
    highlightLines: [10, 11, 12, 13],
    version: 3,
    history: [
      {
        version: 3,
        authorId: "u-thao",
        summary: "Added generic type parameter",
        updatedAt: "2026-12-09T03:24:00Z",
      },
      {
        version: 2,
        authorId: "u-minh",
        summary: "Clear timer on unmount",
        updatedAt: "2026-11-28T09:10:00Z",
      },
      {
        version: 1,
        authorId: "u-thao",
        summary: "Initial version",
        updatedAt: "2026-11-12T08:00:00Z",
      },
    ],
    copies: 1284,
    isFavorite: true,
    createdAt: "2026-11-12T08:00:00Z",
    updatedAt: "2026-12-09T03:24:00Z",
  },
  {
    id: "s-format-currency",
    slug: "format-currency",
    name: "formatCurrency",
    description: "Format numbers as localized currency (VND, USD)",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-formatters",
    tags: ["i18n", "number"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-linh",
    fileName: "utils/formatCurrency.ts",
    code: FORMAT_CURRENCY,
    notes: ["Defaults to Vietnamese đồng; pass `en-US` and `USD` for dollars."],
    version: 2,
    history: history("u-linh", "2026-12-08T07:00:00Z", 2),
    copies: 962,
    isFavorite: false,
    createdAt: "2026-10-02T08:00:00Z",
    updatedAt: "2026-12-08T07:00:00Z",
  },
  {
    id: "s-deep-clone",
    slug: "deep-clone",
    name: "deepClone",
    description: "Structured deep copy with circular reference support",
    language: ECodeLanguage.JavaScript,
    categoryId: "c-objects",
    tags: ["object", "utils"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Team,
    authorId: "u-minh",
    fileName: "utils/deepClone.js",
    code: DEEP_CLONE,
    notes: ["Prefer `structuredClone` when you don’t need symbol keys."],
    version: 1,
    history: history("u-minh", "2026-12-06T09:00:00Z"),
    copies: 341,
    isFavorite: false,
    createdAt: "2026-09-18T08:00:00Z",
    updatedAt: "2026-12-06T09:00:00Z",
  },
  {
    id: "s-use-local-storage",
    slug: "use-local-storage",
    name: "useLocalStorage",
    description: "Sync React state with localStorage, SSR-safe",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-hooks",
    tags: ["react", "ssr", "storage"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-thao",
    fileName: "hooks/useLocalStorage.ts",
    code: USE_LOCAL_STORAGE,
    notes: ["Reads storage lazily so server renders fall back to `initial`."],
    framework: "React 18+",
    version: 2,
    history: history("u-thao", "2026-12-05T10:00:00Z", 2),
    copies: 512,
    isFavorite: true,
    createdAt: "2026-08-21T08:00:00Z",
    updatedAt: "2026-12-05T10:00:00Z",
  },
  {
    id: "s-debounce",
    slug: "debounce",
    name: "debounce",
    description: "Framework-agnostic debounce with cancel and flush",
    language: ECodeLanguage.JavaScript,
    categoryId: "c-async",
    tags: ["timing", "async"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-quang",
    fileName: "utils/debounce.js",
    code: DEBOUNCE,
    notes: [],
    version: 1,
    history: history("u-quang", "2026-12-03T10:00:00Z"),
    copies: 288,
    isFavorite: false,
    createdAt: "2026-07-03T08:00:00Z",
    updatedAt: "2026-12-03T10:00:00Z",
  },
  {
    id: "s-throttle",
    slug: "throttle",
    name: "throttle",
    description: "Limit a function to one call per interval",
    language: ECodeLanguage.JavaScript,
    categoryId: "c-async",
    tags: ["timing", "performance"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-quang",
    fileName: "utils/throttle.js",
    code: THROTTLE,
    notes: [],
    version: 1,
    history: history("u-quang", "2026-12-02T10:00:00Z"),
    copies: 203,
    isFavorite: false,
    createdAt: "2026-07-03T08:00:00Z",
    updatedAt: "2026-12-02T10:00:00Z",
  },
  {
    id: "s-format-date",
    slug: "format-date",
    name: "formatDate",
    description: "Format dates with Intl and relative time",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-formatters",
    tags: ["date", "i18n"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Team,
    authorId: "u-linh",
    fileName: "utils/formatDate.ts",
    code: FORMAT_DATE,
    notes: ["Switched to `Intl.RelativeTimeFormat` for relative dates."],
    version: 4,
    history: history("u-linh", "2026-11-28T10:00:00Z", 4),
    copies: 274,
    isFavorite: false,
    createdAt: "2026-06-10T08:00:00Z",
    updatedAt: "2026-11-28T10:00:00Z",
  },
  {
    id: "s-fetch-with-retry",
    slug: "fetch-with-retry",
    name: "fetchWithRetry",
    description: "fetch wrapper with exponential backoff",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-network",
    tags: ["api", "network"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-quang",
    fileName: "network/fetchWithRetry.ts",
    code: FETCH_WITH_RETRY,
    notes: ["Backoff doubles on each retry: 300, 600, 1200 ms."],
    version: 2,
    history: history("u-quang", "2026-11-25T10:00:00Z", 2),
    copies: 745,
    isFavorite: true,
    createdAt: "2026-05-14T08:00:00Z",
    updatedAt: "2026-11-25T10:00:00Z",
  },
  {
    id: "s-use-throttle",
    slug: "use-throttle",
    name: "useThrottle",
    description:
      "React hook that limits how often a fast-changing value (scroll, resize, pointer) is updated.",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-hooks",
    tags: ["react", "performance", "scroll"],
    status: EResourceStatus.Draft,
    visibility: EVisibility.Team,
    authorId: "u-linh",
    fileName: "useThrottle.ts",
    code: USE_THROTTLE,
    usage: {
      description: "Throttle the scroll position before deriving UI state.",
      fileName: "example.tsx",
      language: ECodeLanguage.Tsx,
      code: USE_THROTTLE_USAGE,
    },
    notes: [
      "Pairs well with useScrollPosition. For trailing-edge only behaviour use useDebounce instead.",
    ],
    framework: "React 18+",
    version: 1,
    history: history("u-linh", "2026-11-20T10:00:00Z"),
    copies: 96,
    isFavorite: false,
    createdAt: "2026-11-20T08:00:00Z",
    updatedAt: "2026-11-20T10:00:00Z",
  },
  {
    id: "s-use-intersection-observer",
    slug: "use-intersection-observer",
    name: "useIntersectionObserver",
    description:
      "Observe when an element enters the viewport for lazy loading and infinite lists.",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-hooks",
    tags: ["react", "performance"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Team,
    authorId: "u-thao",
    fileName: "hooks/useIntersectionObserver.ts",
    code: USE_INTERSECTION_OBSERVER,
    notes: [],
    framework: "React 18+",
    version: 1,
    history: history("u-thao", "2026-12-09T06:00:00Z"),
    copies: 42,
    isFavorite: false,
    createdAt: "2026-12-09T06:00:00Z",
    updatedAt: "2026-12-09T06:00:00Z",
  },
  {
    id: "s-cn",
    slug: "cn",
    name: "cn",
    description: "Merge Tailwind classes without conflicts",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-ui",
    tags: ["css", "tailwind"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-minh",
    fileName: "lib/utils.ts",
    code: CN,
    notes: [],
    version: 1,
    history: history("u-minh", "2026-11-15T10:00:00Z"),
    copies: 688,
    isFavorite: true,
    createdAt: "2026-04-01T08:00:00Z",
    updatedAt: "2026-11-15T10:00:00Z",
  },
  {
    id: "s-axios-refresh-interceptor",
    slug: "axios-refresh-interceptor",
    name: "axiosRefreshInterceptor",
    description: "Refresh the access token once on 401 and replay the request",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-network",
    tags: ["api", "auth"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Team,
    authorId: "u-quang",
    fileName: "configs/axios.config.ts",
    code: AXIOS_REFRESH,
    notes: [],
    version: 2,
    history: history("u-quang", "2026-12-08T04:00:00Z", 2),
    copies: 133,
    isFavorite: false,
    createdAt: "2026-12-08T04:00:00Z",
    updatedAt: "2026-12-08T04:00:00Z",
  },
  {
    id: "s-tsconfig-base",
    slug: "tsconfig-base",
    name: "tsconfig.base.json",
    description: "Strict TypeScript preset shared by every frontend repo",
    language: ECodeLanguage.Json,
    categoryId: "c-config",
    tags: ["typescript", "config"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-an",
    fileName: "tsconfig.base.json",
    code: TSCONFIG_BASE,
    notes: [],
    version: 1,
    history: history("u-an", "2026-12-07T04:00:00Z"),
    copies: 77,
    isFavorite: false,
    createdAt: "2026-12-07T04:00:00Z",
    updatedAt: "2026-12-07T04:00:00Z",
  },
  {
    id: "s-aspect-ratio",
    slug: "aspect-ratio-media",
    name: "aspect-ratio media",
    description: "Avoid layout shift with aspect-ratio",
    language: ECodeLanguage.Css,
    categoryId: "c-ui",
    tags: ["css", "performance"],
    status: EResourceStatus.InReview,
    visibility: EVisibility.Team,
    authorId: "u-linh",
    fileName: "styles/media.css",
    code: ASPECT_RATIO,
    notes: [],
    version: 1,
    history: history("u-linh", "2026-12-06T04:00:00Z"),
    copies: 18,
    isFavorite: false,
    createdAt: "2026-12-06T04:00:00Z",
    updatedAt: "2026-12-06T04:00:00Z",
  },
  {
    id: "s-slugify",
    slug: "slugify",
    name: "slugify",
    description:
      "Turn any title into a URL-safe slug; strips Vietnamese diacritics.",
    language: ECodeLanguage.TypeScript,
    categoryId: "c-formatters",
    tags: ["url", "i18n"],
    status: EResourceStatus.Published,
    visibility: EVisibility.Public,
    authorId: "u-linh",
    fileName: "utils/slugify.ts",
    code: SLUGIFY,
    notes: [],
    version: 1,
    history: history("u-linh", "2026-12-08T02:00:00Z"),
    copies: 431,
    isFavorite: false,
    createdAt: "2026-12-08T02:00:00Z",
    updatedAt: "2026-12-08T02:00:00Z",
  },
  {
    id: "s-sleep-archived",
    slug: "sleep-legacy",
    name: "sleepLegacy",
    description: "Callback-based delay kept for the old build scripts",
    language: ECodeLanguage.JavaScript,
    categoryId: "c-async",
    tags: ["timing"],
    status: EResourceStatus.Archived,
    visibility: EVisibility.Private,
    authorId: "u-duc",
    fileName: "scripts/sleep.js",
    code: "export const sleep = (ms, cb) => setTimeout(cb, ms);",
    notes: [],
    version: 1,
    history: history("u-duc", "2026-08-01T02:00:00Z"),
    copies: 4,
    isFavorite: false,
    createdAt: "2026-08-01T02:00:00Z",
    updatedAt: "2026-08-01T02:00:00Z",
  },
]
