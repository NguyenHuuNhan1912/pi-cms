import {
  keepPreviousData,
  type UseQueryOptions,
  useQuery,
} from "@tanstack/react-query"

import type { IApiPagination } from "~/shared/models/common.model"

/**
 * Query hook factories (ported from hrm-cms-fe), shaped for Supabase.
 *
 * Supabase has no `{ data, message, status }` envelope: PostgREST returns the
 * rows themselves (count in the `Content-Range` header) and one object for a
 * detail. Services built on `SupabaseService` already map that to
 * `IApiPagination<T>` / `T`, so these hooks take the service result as is.
 *
 * @example
 * // hooks/apis/use-snippet-api.ts
 * export const useGetListSnippetApi = createListApiHook(
 *   QUERY_KEY.SNIPPET.LIST,
 *   (params?: ISnippetParams) => SupabaseService.list<ISnippet>("snippets", params)
 * )
 * export const useGetDetailSnippetApi = createDetailApiHook(
 *   QUERY_KEY.SNIPPET.DETAIL,
 *   (id?: string) => SupabaseService.detail<ISnippet>("snippets", id!)
 * )
 *
 * // in a page
 * const { dataList, totalPage, isLoading } = useGetListSnippetApi({ params: { page, size } })
 * const { data: snippet } = useGetDetailSnippetApi({ id, options: { enabled: !!id } })
 */

type TListQueryOptions<TData> = Omit<
  UseQueryOptions<IApiPagination<TData>>,
  "queryKey" | "queryFn"
>

interface IUseListApiConfig<TParams, TData, TExtra extends readonly unknown[]> {
  params?: TParams
  /** Extra cache-key parts, e.g. a tab that the service doesn't receive. */
  extraKeys?: TExtra
  options?: TListQueryOptions<TData>
}

export function createListApiHook<
  TParams,
  TData,
  TExtra extends readonly unknown[] = readonly unknown[],
>(
  baseKey: string,
  service: (params?: TParams) => Promise<IApiPagination<TData>>
) {
  return function useListApi(
    config: IUseListApiConfig<TParams, TData, TExtra> = {}
  ) {
    const { params, extraKeys, options } = config
    const query = useQuery({
      queryKey: [baseKey, params, ...(extraKeys ?? [])],
      queryFn: () => service(params),
      // Keep the current page on screen while the next one loads
      placeholderData: keepPreviousData,
      ...options,
    })
    return {
      ...query,
      dataList: query.data?.content ?? [],
      totalPage: query.data?.totalPages ?? 0,
      totalElement: query.data?.totalElements ?? 0,
    }
  }
}

type TDetailQueryOptions<TData, TSelected> = Omit<
  UseQueryOptions<TData, Error, TSelected>,
  "queryKey" | "queryFn"
>

interface IUseDetailApiConfig<
  TId,
  TParams,
  TData,
  TSelected,
  TExtra extends readonly unknown[],
> {
  id?: TId
  params?: TParams
  extraKeys?: TExtra
  /** `select` may map the row to a view model (e.g. `profileHelper.toProfile`). */
  options?: TDetailQueryOptions<TData, TSelected>
}

export function createDetailApiHook<
  TId extends number | string = string,
  TParams = never,
  TData = unknown,
  TExtra extends readonly unknown[] = readonly unknown[],
>(baseKey: string, service: (id?: TId, params?: TParams) => Promise<TData>) {
  return function useDetailApi<TSelected = TData>(
    config: IUseDetailApiConfig<TId, TParams, TData, TSelected, TExtra> = {}
  ) {
    const { id, params, extraKeys, options } = config
    return useQuery({
      queryKey: [baseKey, id, params, ...(extraKeys ?? [])],
      queryFn: () => service(id, params),
      ...options,
    })
  }
}
