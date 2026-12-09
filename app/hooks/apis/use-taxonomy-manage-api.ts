import { useQuery, useQueryClient } from "@tanstack/react-query"

import useMutationApi from "~/hooks/use-mutation-api"

import { TaxonomyService } from "~/services/taxonomy.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import type {
  ICategory,
  TCategoryPayload,
  TCollectionPayload,
  TTagPayload,
} from "~/shared/models/taxonomy.model"

export function useCategoryList() {
  return useQuery({
    queryKey: [QUERY_KEY.TAXONOMY.CATEGORIES],
    queryFn: () => TaxonomyService.GetListCategory(),
    select: (response) => response.data,
  })
}

export function useTagList() {
  return useQuery({
    queryKey: [QUERY_KEY.TAXONOMY.TAGS],
    queryFn: () => TaxonomyService.GetListTag(),
    select: (response) => response.data,
  })
}

export function useCollectionList() {
  return useQuery({
    queryKey: [QUERY_KEY.TAXONOMY.COLLECTIONS],
    queryFn: () => TaxonomyService.GetListCollection(),
    select: (response) => response.data,
  })
}

export function useCategoryMutations() {
  const client = useQueryClient()
  const queryKey = [QUERY_KEY.TAXONOMY.CATEGORIES]
  const onSuccess = () => client.invalidateQueries({ queryKey })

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
    /** Optimistic: the table reorders immediately, rolls back on error. */
    reorder: useMutationApi({
      mutationFn: (ids: string[]) => TaxonomyService.ReorderCategory(ids),
      onMutate: async (ids) => {
        await client.cancelQueries({ queryKey })
        const previous = client.getQueryData<{ data: ICategory[] }>(queryKey)
        if (previous) {
          const byId = new Map(previous.data.map((item) => [item.id, item]))
          client.setQueryData(queryKey, {
            ...previous,
            data: ids.flatMap((id) => byId.get(id) ?? []),
          })
        }
        return { previous }
      },
      onError: (_error, _ids, context) => {
        if (context?.previous) client.setQueryData(queryKey, context.previous)
      },
      onSettled: onSuccess,
    }),
  }
}

export function useTagMutations() {
  const client = useQueryClient()
  const onSuccess = () =>
    client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.TAGS] })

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
  const onSuccess = () =>
    client.invalidateQueries({ queryKey: [QUERY_KEY.TAXONOMY.COLLECTIONS] })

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
  }
}
