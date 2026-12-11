import type { IApiPagination } from "~/shared/models/common.model"

/**
 * PostgREST (Supabase `rest/v1`) mapping helpers.
 * Filters are query params `column=operator.value`; keys may be camelCase,
 * the axios request interceptor turns them into snake_case columns.
 */

/** `Content-Range: 0-9/57` → 57 · `*\/0` → 0 · missing → `fallback`. */
const parseContentRange = (header: unknown, fallback: number) => {
  if (typeof header !== "string") return fallback
  const total = Number(header.split("/")[1])
  return Number.isFinite(total) ? total : fallback
}

/** Rows + total → the app's pagination shape (pages are 1-based). */
const toPagination = <T>(
  rows: T[],
  total: number,
  page: number,
  size: number
): IApiPagination<T> => ({
  content: rows,
  page,
  size,
  totalElements: total,
  totalPages: Math.max(1, Math.ceil(total / size)),
})

/** Escapes PostgREST reserved characters in a filter value. */
const quote = (value: string) =>
  /[,.:()"\s]/.test(value) ? `"${value.replace(/"/g, '\\"')}"` : value

/** Filter builders: `{ status: filter.eq("PUBLISHED"), name: filter.ilike(keyword) }`. */
const filter = {
  eq: (value: string | number | boolean) => `eq.${quote(String(value))}`,
  neq: (value: string | number | boolean) => `neq.${quote(String(value))}`,
  /** Case-insensitive "contains". */
  ilike: (value: string) => `ilike.*${value.replace(/[*%]/g, "")}*`,
  in: (values: (string | number)[]) =>
    `in.(${values.map((value) => quote(String(value))).join(",")})`,
  /** Array column contains all values, e.g. tags. */
  contains: (values: string[]) =>
    `cs.{${values.map((value) => quote(value)).join(",")}}`,
  gte: (value: string | number) => `gte.${value}`,
  lte: (value: string | number) => `lte.${value}`,
  isNull: () => "is.null",
  notIn: (values: (string | number)[]) =>
    `not.in.(${values.map((value) => quote(String(value))).join(",")})`,
}

/**
 * The `or` query param:
 * `or([["title", filter.ilike(k)], ["slug", filter.ilike(k)]])`
 * → `(title.ilike.*k*,slug.ilike.*k*)`. Columns are written snake_case here
 * (the interceptor only converts param keys, not values).
 */
const or = (conditions: [column: string, condition: string][]) =>
  `(${conditions
    .map(([column, condition]) => `${column}.${condition}`)
    .join(",")})`

/** Free text for `ilike` inside `or=(…)`: drops characters PostgREST parses. */
const searchText = (value: string) => value.replace(/[,()*%"\\]/g, " ").trim()

/** `{ column: "created_at", ascending: false }` → `created_at.desc`. */
const order = (column: string, ascending = true) =>
  `${column}.${ascending ? "asc" : "desc"}`

export const supabaseHelper = {
  parseContentRange,
  toPagination,
  filter,
  or,
  searchText,
  order,
}
