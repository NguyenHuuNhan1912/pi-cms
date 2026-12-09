/**
 * snake_case ⇄ camelCase for API payloads.
 *
 * Supabase (GoTrue + PostgREST) speaks snake_case; the app speaks camelCase.
 * `axios.config.ts` runs `keysToCamel` on every response and `keysToSnake` on
 * every request body / query, so services and models only ever see camelCase.
 */

// ---------- Types ----------

/** `access_token` → `accessToken` */
export type TSnakeToCamel<S extends string> =
  S extends `${infer Head}_${infer Tail}`
    ? `${Head}${Capitalize<TSnakeToCamel<Tail>>}`
    : S

/** `accessToken` → `access_token` */
export type TCamelToSnake<S extends string> =
  S extends `${infer Head}${infer Tail}`
    ? `${Head extends Uppercase<Head> ? (Head extends Lowercase<Head> ? Head : `_${Lowercase<Head>}`) : Head}${TCamelToSnake<Tail>}`
    : S

type TLeaf = Date | Blob | File | FormData | ArrayBuffer | URLSearchParams

/** Deeply renames every key of `T` to camelCase. */
export type TCamelKeys<T> = T extends TLeaf
  ? T
  : T extends readonly (infer U)[]
    ? TCamelKeys<U>[]
    : T extends object
      ? {
          [K in keyof T as K extends string ? TSnakeToCamel<K> : K]: TCamelKeys<
            T[K]
          >
        }
      : T

/** Deeply renames every key of `T` to snake_case. */
export type TSnakeKeys<T> = T extends TLeaf
  ? T
  : T extends readonly (infer U)[]
    ? TSnakeKeys<U>[]
    : T extends object
      ? {
          [K in keyof T as K extends string ? TCamelToSnake<K> : K]: TSnakeKeys<
            T[K]
          >
        }
      : T

// ---------- Strings ----------

/**
 * `access_token` → `accessToken`, `user_metadata` → `userMetadata`.
 * Leading underscores are kept (`_id` stays `_id`); camelCase input is
 * returned unchanged.
 */
const toCamelCase = (value: string): string => {
  const leading = value.match(/^_*/)?.[0] ?? ""
  return (
    leading +
    value
      .slice(leading.length)
      .replace(/_+([a-z0-9])/g, (_, char: string) => char.toUpperCase())
  )
}

/**
 * `accessToken` → `access_token`, `userID` → `user_id`.
 * snake_case input is returned unchanged.
 */
const toSnakeCase = (value: string): string =>
  value
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .toLowerCase()

// ---------- Objects ----------

/** Only plain objects are walked: Date, File, FormData, class instances… pass through. */
const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== "object") return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

const transformKeys = (
  input: unknown,
  transform: (key: string) => string
): unknown => {
  if (Array.isArray(input)) {
    return input.map((item) => transformKeys(item, transform))
  }
  if (!isPlainObject(input)) return input

  const output: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    output[transform(key)] = transformKeys(value, transform)
  }
  return output
}

/** Deeply converts every key to camelCase. Values are never touched. */
const keysToCamel = <T>(input: T): TCamelKeys<T> =>
  transformKeys(input, toCamelCase) as TCamelKeys<T>

/** Deeply converts every key to snake_case. Values are never touched. */
const keysToSnake = <T>(input: T): TSnakeKeys<T> =>
  transformKeys(input, toSnakeCase) as TSnakeKeys<T>

export const caseHelper = {
  toCamelCase,
  toSnakeCase,
  isPlainObject,
  keysToCamel,
  keysToSnake,
}
