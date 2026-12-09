/**
 * Common helpers shown in the design.
 * TODO(assumption): replace with API data once the helpers endpoint exists.
 */
import { ECodeLanguage } from "~/shared/enums/common.enum"
import type { IHelper, IHelperCategory } from "~/shared/models/helper.model"

export const MOCK_HELPER_CATEGORIES: IHelperCategory[] = [
  { id: "hc-string", name: "String", color: "#00B8D9" },
  { id: "hc-number", name: "Number", color: "#FFAB00" },
  { id: "hc-date", name: "Date", color: "#8E33FF" },
  { id: "hc-array", name: "Array", color: "#00A76F" },
  { id: "hc-object", name: "Object", color: "#00A76F" },
  { id: "hc-async", name: "Async", color: "#8E33FF" },
  { id: "hc-validation", name: "Validation", color: "#FF5630" },
]

/** Languages offered in the filter column. */
export const HELPER_LANGUAGES = [
  ECodeLanguage.TypeScript,
  ECodeLanguage.JavaScript,
  ECodeLanguage.Python,
] as const

const helper = (
  item: Omit<IHelper, "slug" | "createdAt"> & { createdAt?: string }
): IHelper => ({
  ...item,
  slug: item.name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
  createdAt: item.createdAt ?? "2026-08-01T08:00:00Z",
})

export const MOCK_HELPERS: IHelper[] = [
  helper({
    id: "h-format-currency",
    name: "formatCurrency",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-number",
    description:
      "Format a number as localized currency with Intl.NumberFormat.",
    signature: "(value: number, locale?: string, currency?: string) => string",
    fileName: "utils/formatCurrency.ts",
    code: `export const formatCurrency = (
  value: number,
  locale = 'vi-VN',
  currency = 'VND',
): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);

formatCurrency(1250000); // "1.250.000 ₫"
formatCurrency(49.9, 'en-US', 'USD'); // "$49.90"`,
    tags: ["i18n", "number"],
    copies: 962,
    authorId: "u-linh",
    updatedAt: "2026-12-08T08:00:00Z",
  }),
  helper({
    id: "h-slugify",
    name: "slugify",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-string",
    description:
      "Turn any title into a URL-safe slug; strips Vietnamese diacritics.",
    signature: "(input: string) => string",
    fileName: "utils/slugify.ts",
    code: `export const slugify = (input: string): string =>
  input
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

slugify('Định dạng tiền tệ'); // "dinh-dang-tien-te"`,
    tags: ["url", "i18n"],
    copies: 431,
    authorId: "u-minh",
    updatedAt: "2026-12-05T08:00:00Z",
  }),
  helper({
    id: "h-group-by",
    name: "groupBy",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-array",
    description: "Group array items by a computed key.",
    signature:
      "<T, K extends PropertyKey>(items: T[], key: (item: T) => K) => Record<K, T[]>",
    fileName: "utils/groupBy.ts",
    code: `export function groupBy<T, K extends PropertyKey>(
  items: T[],
  key: (item: T) => K,
): Record<K, T[]> {
  return items.reduce(
    (groups, item) => {
      (groups[key(item)] ||= []).push(item);
      return groups;
    },
    {} as Record<K, T[]>,
  );
}`,
    tags: ["array", "collections"],
    copies: 388,
    authorId: "u-thao",
    updatedAt: "2026-12-01T08:00:00Z",
  }),
  helper({
    id: "h-sleep",
    name: "sleep",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-async",
    description: "Promise-based delay for retries, demos and tests.",
    signature: "(ms: number) => Promise<void>",
    fileName: "utils/sleep.ts",
    code: `export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

await sleep(300);`,
    tags: ["promise", "timing"],
    copies: 352,
    authorId: "u-quang",
    updatedAt: "2026-11-28T08:00:00Z",
  }),
  helper({
    id: "h-chunk",
    name: "chunk",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-array",
    description: "Split an array into fixed-size batches.",
    signature: "<T>(items: T[], size: number) => T[][]",
    fileName: "utils/chunk.ts",
    code: `export function chunk<T>(items: T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }
  return batches;
}

chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]`,
    tags: ["array", "batch"],
    copies: 214,
    authorId: "u-duc",
    updatedAt: "2026-11-25T08:00:00Z",
  }),
  helper({
    id: "h-is-email",
    name: "isEmail",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-validation",
    description: "Pragmatic email check for form validation.",
    signature: "(value: string) => boolean",
    fileName: "utils/isEmail.ts",
    code: `const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/;

export const isEmail = (value: string): boolean => EMAIL.test(value.trim());

isEmail('linh.pham@pi-cms.dev'); // true`,
    tags: ["forms", "regex"],
    copies: 198,
    authorId: "u-an",
    updatedAt: "2026-11-20T08:00:00Z",
  }),
  helper({
    id: "h-clamp",
    name: "clamp",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-number",
    description: "Restrict a number to an inclusive range.",
    signature: "(value: number, min: number, max: number) => number",
    fileName: "utils/clamp.ts",
    code: `export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

clamp(120, 0, 100); // 100`,
    tags: ["math"],
    copies: 176,
    authorId: "u-linh",
    updatedAt: "2026-11-18T08:00:00Z",
  }),
  helper({
    id: "h-debounce",
    name: "debounce",
    language: ECodeLanguage.JavaScript,
    categoryId: "hc-async",
    description: "Delay a function until calls stop for a given time.",
    signature: "(fn, wait = 300) => (...args) => void",
    fileName: "utils/debounce.js",
    code: `export function debounce(fn, wait = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}`,
    tags: ["timing", "events"],
    copies: 164,
    authorId: "u-minh",
    updatedAt: "2026-11-16T08:00:00Z",
  }),
  helper({
    id: "h-truncate",
    name: "truncate",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-string",
    description: "Shorten text to a max length and add an ellipsis.",
    signature: "(text: string, max: number) => string",
    fileName: "utils/truncate.ts",
    code: `export const truncate = (text: string, max: number): string =>
  text.length <= max ? text : \`\${text.slice(0, max - 1).trimEnd()}…\`;`,
    tags: ["text"],
    copies: 151,
    authorId: "u-thao",
    updatedAt: "2026-11-14T08:00:00Z",
  }),
  helper({
    id: "h-format-relative",
    name: "formatRelative",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-date",
    description: "Human-friendly relative time with Intl.RelativeTimeFormat.",
    signature: "(date: Date, locale?: string) => string",
    fileName: "utils/formatRelative.ts",
    code: `const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

export function formatRelative(date: Date, locale = 'en'): string {
  const seconds = (date.getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(Math.round(seconds), 'second');
}`,
    tags: ["date", "i18n"],
    copies: 142,
    authorId: "u-quang",
    updatedAt: "2026-11-12T08:00:00Z",
  }),
  helper({
    id: "h-pick",
    name: "pick",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-object",
    description: "Create an object with only the listed keys.",
    signature: "<T, K extends keyof T>(obj: T, keys: K[]) => Pick<T, K>",
    fileName: "utils/pick.ts",
    code: `export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) result[key] = obj[key];
  }
  return result;
}`,
    tags: ["object"],
    copies: 133,
    authorId: "u-duc",
    updatedAt: "2026-11-10T08:00:00Z",
  }),
  helper({
    id: "h-retry",
    name: "retry",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-async",
    description: "Retry an async task with exponential backoff.",
    signature: "<T>(task: () => Promise<T>, attempts?: number) => Promise<T>",
    fileName: "utils/retry.ts",
    code: `export async function retry<T>(task: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      await new Promise((r) => setTimeout(r, 2 ** attempt * 200));
    }
  }
  throw lastError;
}`,
    tags: ["promise", "network"],
    copies: 127,
    authorId: "u-quang",
    updatedAt: "2026-11-08T08:00:00Z",
  }),
  helper({
    id: "h-deep-merge",
    name: "deepMerge",
    language: ECodeLanguage.JavaScript,
    categoryId: "hc-object",
    description: "Recursively merge plain objects; arrays are replaced.",
    signature: "(target, source) => object",
    fileName: "utils/deepMerge.js",
    code: `const isPlain = (value) => Object.prototype.toString.call(value) === '[object Object]';

export function deepMerge(target, source) {
  const output = { ...target };
  for (const [key, value] of Object.entries(source)) {
    output[key] = isPlain(value) && isPlain(target[key]) ? deepMerge(target[key], value) : value;
  }
  return output;
}`,
    tags: ["object", "config"],
    copies: 118,
    authorId: "u-minh",
    updatedAt: "2026-11-06T08:00:00Z",
  }),
  helper({
    id: "h-unique-by",
    name: "uniqueBy",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-array",
    description: "Remove duplicates by a computed key, keeping the first.",
    signature: "<T>(items: T[], key: (item: T) => unknown) => T[]",
    fileName: "utils/uniqueBy.ts",
    code: `export function uniqueBy<T>(items: T[], key: (item: T) => unknown): T[] {
  const seen = new Set<unknown>();
  return items.filter((item) => {
    const id = key(item);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}`,
    tags: ["array"],
    copies: 104,
    authorId: "u-thao",
    updatedAt: "2026-11-03T08:00:00Z",
  }),
  helper({
    id: "h-is-phone-vn",
    name: "isPhoneVN",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-validation",
    description: "Validate Vietnamese mobile numbers (+84 or 0 prefix).",
    signature: "(value: string) => boolean",
    fileName: "utils/isPhoneVN.ts",
    code: `const PHONE_VN = /^(?:\\+84|0)(3|5|7|8|9)\\d{8}$/;

export const isPhoneVN = (value: string): boolean =>
  PHONE_VN.test(value.replace(/[\\s.-]/g, ''));`,
    tags: ["forms", "regex"],
    copies: 96,
    authorId: "u-an",
    updatedAt: "2026-10-30T08:00:00Z",
  }),
  helper({
    id: "h-add-days",
    name: "addDays",
    language: ECodeLanguage.JavaScript,
    categoryId: "hc-date",
    description: "Return a new date shifted by a number of days.",
    signature: "(date, days) => Date",
    fileName: "utils/addDays.js",
    code: `export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}`,
    tags: ["date"],
    copies: 88,
    authorId: "u-duc",
    updatedAt: "2026-10-26T08:00:00Z",
  }),
  helper({
    id: "h-format-bytes",
    name: "formatBytes",
    language: ECodeLanguage.TypeScript,
    categoryId: "hc-number",
    description: "Readable file sizes: 1536 → “1.5 KB”.",
    signature: "(bytes: number, decimals?: number) => string",
    fileName: "utils/formatBytes.ts",
    code: `const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1);
  return \`\${(bytes / 1024 ** index).toFixed(decimals)} \${UNITS[index]}\`;
}`,
    tags: ["number", "files"],
    copies: 81,
    authorId: "u-linh",
    updatedAt: "2026-10-22T08:00:00Z",
  }),
  helper({
    id: "h-capitalize",
    name: "capitalize",
    language: ECodeLanguage.JavaScript,
    categoryId: "hc-string",
    description: "Uppercase the first letter of a string.",
    signature: "(text) => string",
    fileName: "utils/capitalize.js",
    code: `export const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : text;`,
    tags: ["text"],
    copies: 74,
    authorId: "u-minh",
    updatedAt: "2026-10-18T08:00:00Z",
  }),
  helper({
    id: "h-snake-case",
    name: "snake_case",
    language: ECodeLanguage.Python,
    categoryId: "hc-string",
    description: "Convert camelCase or kebab-case keys to snake_case.",
    signature: "(value: str) -> str",
    fileName: "utils/snake_case.py",
    code: `import re


def snake_case(value: str) -> str:
    value = re.sub(r"[-\\s]+", "_", value)
    return re.sub(r"(?<!^)(?=[A-Z])", "_", value).lower()


snake_case("createdAt")  # "created_at"`,
    tags: ["text", "api"],
    copies: 63,
    authorId: "u-quang",
    updatedAt: "2026-10-14T08:00:00Z",
  }),
  helper({
    id: "h-chunked",
    name: "chunked",
    language: ECodeLanguage.Python,
    categoryId: "hc-array",
    description: "Yield fixed-size batches from any iterable.",
    signature: "(items: Iterable[T], size: int) -> Iterator[list[T]]",
    fileName: "utils/chunked.py",
    code: `from itertools import islice
from typing import Iterable, Iterator, TypeVar

T = TypeVar("T")


def chunked(items: Iterable[T], size: int) -> Iterator[list[T]]:
    iterator = iter(items)
    while batch := list(islice(iterator, size)):
        yield batch`,
    tags: ["array", "batch"],
    copies: 52,
    authorId: "u-duc",
    updatedAt: "2026-10-10T08:00:00Z",
  }),
  helper({
    id: "h-parse-iso-date",
    name: "parse_iso_date",
    language: ECodeLanguage.Python,
    categoryId: "hc-date",
    description: "Parse ISO 8601 strings, including a trailing Z.",
    signature: "(value: str) -> datetime",
    fileName: "utils/parse_iso_date.py",
    code: `from datetime import datetime


def parse_iso_date(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00"))`,
    tags: ["date"],
    copies: 47,
    authorId: "u-an",
    updatedAt: "2026-10-06T08:00:00Z",
  }),
]
