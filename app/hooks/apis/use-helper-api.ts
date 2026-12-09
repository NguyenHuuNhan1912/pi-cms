import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import useMutationApi from "~/hooks/use-mutation-api"

import { HelperService } from "~/services/helper.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import type {
  IHelperParams,
  THelperPayload,
} from "~/shared/models/helper.model"

export function useHelperList(params: IHelperParams) {
  const query = useQuery({
    queryKey: [QUERY_KEY.HELPER.LIST, params],
    queryFn: () => HelperService.GetListHelper(params),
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

export function useHelperCounts(
  params: Pick<IHelperParams, "keyword" | "languages">
) {
  return useQuery({
    queryKey: [QUERY_KEY.HELPER.LIST, "counts", params],
    queryFn: () => HelperService.GetHelperCounts(params),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  })
}

export function useHelperCategories() {
  const query = useQuery({
    queryKey: [QUERY_KEY.HELPER.LIST, "categories"],
    queryFn: () => HelperService.GetHelperCategories(),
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

export function useHelperMutations() {
  const client = useQueryClient()
  const invalidate = () =>
    client.invalidateQueries({ queryKey: [QUERY_KEY.HELPER.LIST] })

  return {
    create: useMutationApi({
      mutationFn: (payload: THelperPayload) =>
        HelperService.CreateHelper(payload),
      onSuccess: invalidate,
    }),
    trackCopy: useMutationApi({
      mutationFn: (id: string) => HelperService.TrackCopy(id),
      onSuccess: invalidate,
    }),
  }
}
