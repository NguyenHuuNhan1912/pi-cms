import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import useMutationApi from "~/hooks/use-mutation-api"

import { useProfile } from "~/hooks/apis/use-auth-api"
import { SnippetService } from "~/services/snippet.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import type {
  ISnippet,
  ISnippetParams,
  TSnippetPayload,
} from "~/shared/models/snippet.model"

export function useSnippetList(params: ISnippetParams) {
  const query = useQuery({
    queryKey: [QUERY_KEY.SNIPPET.LIST, params],
    queryFn: () => SnippetService.GetListSnippet(params),
    placeholderData: keepPreviousData,
  })
  const page = query.data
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
  })
}

export function useSnippetDetail(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.DETAIL, idOrSlug],
    queryFn: () => SnippetService.GetDetailSnippet(idOrSlug!),
    enabled: Boolean(idOrSlug),
    // A missing snippet is final: show the 404 state right away
    retry: (failureCount, error) =>
      (error as { status?: number }).status !== 404 && failureCount < 1,
  })
}

export function useRelatedSnippets(
  snippet: Pick<ISnippet, "id" | "categoryId"> | undefined,
  limit = 4
) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.RELATED, snippet?.id, limit],
    queryFn: () => SnippetService.GetRelatedSnippet(snippet!, limit),
    enabled: Boolean(snippet),
  })
}

/** Snippet search for the ⌘K palette. */
export function useSnippetSearch(keyword: string, enabled = true) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.SEARCH, keyword],
    queryFn: () =>
      SnippetService.GetListSnippet({ keyword, size: 6, sortBy: "copies" }),
    select: (page) => page.content,
    enabled,
    placeholderData: keepPreviousData,
  })
}

/** Invalidates every snippet query (and taxonomy counts) after a write. */
function useInvalidateSnippets() {
  const client = useQueryClient()
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.LIST] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.DETAIL] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.RELATED] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.SEARCH] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.DASHBOARD.OVERVIEW] }),
      // Category / tag / collection snippet counts
      client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.CATEGORIES] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.TAGS] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.COLLECTIONS] }),
    ])
}

export function useSnippetMutations() {
  const invalidate = useInvalidateSnippets()
  const onSuccess = () => invalidate()
  // New snippets and copies are authored by the signed-in user
  const { data: profile } = useProfile()

  return {
    create: useMutationApi({
      mutationFn: (payload: TSnippetPayload) =>
        SnippetService.CreateSnippet(payload, profile?.id),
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
      mutationFn: (snippet: ISnippet) =>
        SnippetService.DuplicateSnippet(snippet, profile?.id),
      onSuccess,
    }),
    remove: useMutationApi({
      mutationFn: (id: string) => SnippetService.DeleteSnippet(id),
      onSuccess,
    }),
    restore: useMutationApi({
      mutationFn: (snippet: ISnippet) => SnippetService.RestoreSnippet(snippet),
      onSuccess,
    }),
    toggleFavorite: useMutationApi({
      mutationFn: (snippet: ISnippet) => SnippetService.ToggleFavorite(snippet),
      onSuccess,
    }),
    trackCopy: useMutationApi({
      mutationFn: (snippet: ISnippet) => SnippetService.TrackCopy(snippet),
    }),
  }
}

export function useCheckSlug(slug: string, excludeId?: string) {
  return useQuery({
    queryKey: [QUERY_KEY.SNIPPET.LIST, "check-slug", slug, excludeId],
    queryFn: () => SnippetService.CheckSlug(slug, excludeId),
    enabled: slug.length > 0,
    staleTime: 0,
  })
}
