import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { ComponentService } from "~/services/component.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import type {
  IComponentParams,
  TComponentPayload,
} from "~/shared/models/component.model"

export function useComponentList(params: IComponentParams) {
  const query = useQuery({
    queryKey: [QUERY_KEY.COMPONENT.LIST, params],
    queryFn: () => ComponentService.GetListComponent(params),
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

/** Counts per framework tab, for the current keyword. */
export function useComponentCounts(keyword?: string) {
  return useQuery({
    queryKey: [QUERY_KEY.COMPONENT.LIST, "counts", keyword],
    queryFn: () => ComponentService.GetComponentCounts(keyword),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  })
}

export function useComponentDetail(idOrSlug: string | null | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY.COMPONENT.DETAIL, idOrSlug],
    queryFn: () => ComponentService.GetDetailComponent(idOrSlug!),
    select: (response) => response.data,
    enabled: Boolean(idOrSlug),
    placeholderData: keepPreviousData,
  })
}

export function useComponentMutations() {
  const client = useQueryClient()
  const onSuccess = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [QUERY_KEY.COMPONENT.LIST] }),
      client.invalidateQueries({ queryKey: [QUERY_KEY.COMPONENT.DETAIL] }),
    ])

  return {
    create: useMutation({
      mutationFn: (payload: TComponentPayload) =>
        ComponentService.CreateComponent(payload),
      onSuccess,
    }),
    update: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string
        payload: TComponentPayload
      }) => ComponentService.UpdateComponent(id, payload),
      onSuccess,
    }),
    remove: useMutation({
      mutationFn: (id: string) => ComponentService.DeleteComponent(id),
      onSuccess,
    }),
    trackCopy: useMutation({
      mutationFn: (id: string) => ComponentService.TrackCopy(id),
    }),
  }
}
