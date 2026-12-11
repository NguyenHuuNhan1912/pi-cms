import { useQuery, useQueryClient } from "@tanstack/react-query"

import useMutationApi from "~/hooks/use-mutation-api"

import { TaxonomyService } from "~/services/taxonomy.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import type {
  TCategoryPayload,
  TCollectionPayload,
  TTagPayload,
} from "~/shared/models/taxonomy.model"

/** Taxonomy changes rarely: reuse it across screens for a minute. */
const STALE_TIME = 60_000

export function useCategoryList() {
  return useQuery({
    queryKey: [QUERY_KEY.TAXONOMY.CATEGORIES],
    queryFn: () => TaxonomyService.GetListCategory(),
    staleTime: STALE_TIME,
  })
}

export function useTagList() {
  return useQuery({
    queryKey: [QUERY_KEY.TAXONOMY.TAGS],
    queryFn: () => TaxonomyService.GetListTag(),
    staleTime: STALE_TIME,
  })
}

export function useCollectionList() {
  return useQuery({
    queryKey: [QUERY_KEY.TAXONOMY.COLLECTIONS],
    queryFn: () => TaxonomyService.GetListCollection(),
    staleTime: STALE_TIME,
  })
}

/**
 * Categories and collections depend on each other (a collection lists its
 * categories and sums their snippets), so a write refreshes both.
 */
const invalidateCategoriesAndCollections = (
  client: ReturnType<typeof useQueryClient>
) =>
  Promise.all([
    client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.CATEGORIES] }),
    client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.COLLECTIONS] }),
  ])

export function useCategoryMutations() {
  const client = useQueryClient()
  const onSuccess = () => invalidateCategoriesAndCollections(client)

  return {
    create: useMutationApi({
      mutationFn: (payload: TCategoryPayload) =>
        TaxonomyService.CreateCategory(payload),
      onSuccess,
    }),
    update: useMutationApi({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string
        payload: TCategoryPayload
      }) => TaxonomyService.UpdateCategory(id, payload),
      onSuccess,
    }),
    remove: useMutationApi({
      mutationFn: (id: string) => TaxonomyService.DeleteCategory(id),
      onSuccess,
    }),
  }
}

export function useTagMutations() {
  const client = useQueryClient()
  // Snippets show tag names: refresh them too
  const onSuccess = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.TAGS] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.LIST] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.SNIPPET.DETAIL] }),
    ])

  return {
    create: useMutationApi({
      mutationFn: (payload: TTagPayload) => TaxonomyService.CreateTag(payload),
      onSuccess,
    }),
    update: useMutationApi({
      mutationFn: ({ id, payload }: { id: string; payload: TTagPayload }) =>
        TaxonomyService.UpdateTag(id, payload),
      onSuccess,
    }),
    remove: useMutationApi({
      mutationFn: (id: string) => TaxonomyService.DeleteTag(id),
      onSuccess,
    }),
  }
}

export function useCollectionMutations() {
  const client = useQueryClient()
  const onSuccess = () => invalidateCategoriesAndCollections(client)

  return {
    create: useMutationApi({
      mutationFn: (payload: TCollectionPayload) =>
        TaxonomyService.CreateCollection(payload),
      onSuccess,
    }),
    update: useMutationApi({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string
        payload: TCollectionPayload
      }) => TaxonomyService.UpdateCollection(id, payload),
      onSuccess,
    }),
    remove: useMutationApi({
      mutationFn: (id: string) => TaxonomyService.DeleteCollection(id),
      onSuccess,
    }),
    /** Takes a category out of one collection; it stays in the others. */
    removeCategory: useMutationApi({
      mutationFn: ({
        collectionId,
        categoryId,
      }: {
        collectionId: string
        categoryId: string
      }) =>
        TaxonomyService.RemoveCategoryFromCollection(collectionId, categoryId),
      onSuccess,
    }),
  }
}
