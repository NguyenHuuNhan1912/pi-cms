import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import useMutationApi from "~/hooks/use-mutation-api"

import { TipService } from "~/services/tip.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import type {
  ITipParams,
  TTipPayload,
  TTipVote,
} from "~/shared/models/tip.model"

export function useTipList(params: ITipParams) {
  const query = useQuery({
    queryKey: [QUERY_KEY.TIP.LIST, params],
    queryFn: () => TipService.GetListTip(params),
    placeholderData: keepPreviousData,
  })
  const page = query.data?.data
  return {
    ...query,
    dataList: page?.content ?? [],
    page: page?.page ?? 1,
    pageSize: page?.size ?? 0,
    totalPage: page?.totalPages ?? 1,
    totalElement: page?.totalElements ?? 0,
  }
}

export function useTipCounts(
  params: Pick<ITipParams, "keyword" | "categoryId">
) {
  return useQuery({
    queryKey: [QUERY_KEY.TIP.LIST, "counts", params],
    queryFn: () => TipService.GetTipCounts(params),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  })
}

export function useTipCategories() {
  const query = useQuery({
    queryKey: [QUERY_KEY.TIP.LIST, "categories"],
    queryFn: () => TipService.GetTipCategories(),
    select: (response) => response.data,
    staleTime: Infinity,
  })
  const categories = query.data ?? []
  return {
    ...query,
    categories,
    getCategory: (id: string) => categories.find((item) => item.id === id),
  }
}

export function useFeaturedTip() {
  return useQuery({
    queryKey: [QUERY_KEY.TIP.LIST, "featured"],
    queryFn: () => TipService.GetFeaturedTip(),
    select: (response) => response.data,
  })
}

export function useTipDetail(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY.TIP.DETAIL, idOrSlug],
    queryFn: () => TipService.GetDetailTip(idOrSlug!),
    select: (response) => response.data,
    enabled: Boolean(idOrSlug),
    retry: false,
  })
}

export function useMoreTips(id: string | undefined, limit = 3) {
  return useQuery({
    queryKey: [QUERY_KEY.TIP.LIST, "more", id, limit],
    queryFn: () => TipService.GetMoreTips(id!, limit),
    select: (response) => response.data,
    enabled: Boolean(id),
  })
}

export function useTipMutations() {
  const client = useQueryClient()
  const invalidate = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [QUERY_KEY.TIP.LIST] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.TIP.DETAIL] }),
    ])

  return {
    create: useMutationApi({
      mutationFn: (payload: TTipPayload) => TipService.CreateTip(payload),
      onSuccess: invalidate,
    }),
    update: useMutationApi({
      mutationFn: ({ id, payload }: { id: string; payload: TTipPayload }) =>
        TipService.UpdateTip(id, payload),
      onSuccess: invalidate,
    }),
    remove: useMutationApi({
      mutationFn: (id: string) => TipService.DeleteTip(id),
      onSuccess: invalidate,
    }),
    vote: useMutationApi({
      mutationFn: ({ id, vote }: { id: string; vote: TTipVote }) =>
        TipService.VoteTip(id, vote),
      onSuccess: (response) => {
        client.setQueryData([QUERY_KEY.TIP.DETAIL, response.data.id], response)
        client.setQueryData(
          [QUERY_KEY.TIP.DETAIL, response.data.slug],
          response
        )
        return client.invalidateQueries({ queryKey: [QUERY_KEY.TIP.LIST] })
      },
    }),
  }
}
