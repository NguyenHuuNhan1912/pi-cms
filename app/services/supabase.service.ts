import axiosClient from "~/configs/axios.config"
import { supabaseHelper } from "~/helpers/supabase.helper"
import { API_SUPABASE } from "~/shared/constants/api.constant"
import { DEFAULT_PAGE_SIZE } from "~/shared/constants/common.constant"
import type { IApiPagination } from "~/shared/models/common.model"

export interface ISupabaseListQuery {
  page?: number
  size?: number
  /** PostgREST `select`, e.g. `*,category:categories(name)`. Default `*`. */
  select?: string
  /** e.g. `supabaseHelper.order("created_at", false)`. */
  order?: string
  /** `{ status: supabaseHelper.filter.eq("PUBLISHED") }` (camelCase keys are fine). */
  filters?: Record<string, string | undefined>
}

/** The response interceptor already returns the (camelCased) body. */
const body = <T>(request: Promise<unknown>) => request as Promise<T>

/** Ask PostgREST for one object instead of an array. */
const SINGLE_OBJECT = { Accept: "application/vnd.pgrst.object+json" }
/** Return the written row(s) from POST / PATCH. */
const RETURN_ROW = { Prefer: "return=representation" }

/**
 * Generic CRUD over Supabase tables (`/rest/v1/<table>`).
 * Rows come back camelCased (`created_at` → `createdAt`) and payloads go out
 * snake_cased, both by the axios interceptors.
 */
export const SupabaseService = {
  /** One page of rows + total count, as `IApiPagination<T>`. */
  list: async <T>(
    table: string,
    {
      page = 1,
      size = DEFAULT_PAGE_SIZE,
      select = "*",
      order,
      filters,
    }: ISupabaseListQuery = {}
  ): Promise<IApiPagination<T>> => {
    const activeFilters = Object.fromEntries(
      Object.entries(filters ?? {}).filter(([, value]) => value !== undefined)
    )
    const { rows, total } = await body<{ rows: T[]; total: number }>(
      axiosClient.get(API_SUPABASE.TABLE(table), {
        params: {
          select,
          order,
          limit: size,
          offset: (page - 1) * size,
          ...activeFilters,
        },
        withCount: true,
      })
    )
    return supabaseHelper.toPagination(rows, total, page, size)
  },

  /** One row by `id` (404-like PostgREST error when it doesn't exist). */
  detail: async <T>(
    table: string,
    id: string | number,
    select = "*"
  ): Promise<T> => {
    return body<T>(
      axiosClient.get(API_SUPABASE.TABLE(table), {
        params: { select, id: supabaseHelper.filter.eq(id) },
        headers: SINGLE_OBJECT,
      })
    )
  },

  create: async <T, TPayload extends object = Partial<T>>(
    table: string,
    payload: TPayload
  ): Promise<T> => {
    return body<T>(
      axiosClient.post(API_SUPABASE.TABLE(table), payload, {
        headers: { ...SINGLE_OBJECT, ...RETURN_ROW },
      })
    )
  },

  update: async <T, TPayload extends object = Partial<T>>(
    table: string,
    id: string | number,
    payload: TPayload
  ): Promise<T> => {
    return body<T>(
      axiosClient.patch(API_SUPABASE.TABLE(table), payload, {
        params: { id: supabaseHelper.filter.eq(id) },
        headers: { ...SINGLE_OBJECT, ...RETURN_ROW },
      })
    )
  },

  remove: async (table: string, id: string | number): Promise<void> => {
    await axiosClient.delete(API_SUPABASE.TABLE(table), {
      params: { id: supabaseHelper.filter.eq(id) },
    })
  },
}
