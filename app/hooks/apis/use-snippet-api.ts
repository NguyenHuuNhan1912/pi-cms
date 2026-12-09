import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import useMutationApi from "~/hooks/use-mutation-api"

import { SnippetService } from "~/services/snippet.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import type {
  ISnippetParams,
  TSnippetPayload,
} from "~/shared/models/snippet.model"

export function useSnippetList(params: ISnippetParams) {
  const query = useQuery({
    queryKey: [QUERY_KEY.SNIPPET.LIST, params],
    queryFn: () => SnippetService.GetListSnippet(params),
    placeholderData: keepPreviousData,
  })
  const page = query.data?.data
  return {
    ...query,
    dataList: page?.content ?? [],
    totalPage: page?.totalPages ?? 1,
    totalElement: page?.totalElements ?? 0,
  }
}

export function useSnippetCounts() {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.LIST, "counts"],
    queryFn: () => SnippetService.GetSnippetCounts(),
    select: (response) => response.data,
  })
}

export function useSnippetDetail(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.DETAIL, idOrSlug],
    queryFn: () => SnippetService.GetDetailSnippet(idOrSlug!),
    select: (response) => response.data,
    enabled: Boolean(idOrSlug),
    // A missing snippet is final: show the 404 state right away
    retry: (failureCount, error) =>
      (error as { status?: number }).status !== 404 && failureCount < 1,
  })
}

export function useRelatedSnippets(id: string | undefined, limit = 4) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.RELATED, id, limit],
    queryFn: () => SnippetService.GetRelatedSnippet(id!, limit),
    select: (response) => response.data,
    enabled: Boolean(id),
  })
}

/** Snippet search for the ⌘K palette. */
export function useSnippetSearch(keyword: string, enabled = true) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.SEARCH, keyword],
    queryFn: () =>
      SnippetService.GetListSnippet({ keyword, size: 6, sortBy: "copies" }),
    select: (response) => response.data.content,
    enabled,
    placeholderData: keepPreviousData,
  })
}

/** Invalidates every snippet query after a write. */
function useInvalidateSnippets() {
  const client = useQueryClient()
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.LIST] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.DETAIL] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.RELATED] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.SEARCH] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.DASHBOARD.OVERVIEW] }),
    ])
}

export function useSnippetMutations() {
  const invalidate = useInvalidateSnippets()
  const onSuccess = () => invalidate()

  return {
    create: useMutationApi({
      mutationFn: (payload: TSnippetPayload) =>
        SnippetService.CreateSnippet(payload),
      onSuccess,
    }),
    update: useMutationApi({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string
        payload: Partial<TSnippetPayload>
      }) => SnippetService.UpdateSnippet(id, payload),
      onSuccess,
    }),
    duplicate: useMutationApi({
      mutationFn: (id: string) => SnippetService.DuplicateSnippet(id),
      onSuccess,
    }),
    remove: useMutationApi({
      mutationFn: (id: string) => SnippetService.DeleteSnippet(id),
      onSuccess,
    }),
    restore: useMutationApi({
      mutationFn: SnippetService.RestoreSnippet,
      onSuccess,
    }),
    toggleFavorite: useMutationApi({
      mutationFn: (id: string) => SnippetService.ToggleFavorite(id),
      onSuccess,
    }),
    trackCopy: useMutationApi({
      mutationFn: (id: string) => SnippetService.TrackCopy(id),
    }),
  }
}

export function useCheckSlug(slug: string, excludeId?: string) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.LIST, "check-slug", slug, excludeId],
    queryFn: () => SnippetService.CheckSlug(slug, excludeId),
    select: (response) => response.data,
    enabled: slug.length > 0,
    staleTime: 0,
  })
}
