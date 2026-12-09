import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
} from "@tanstack/react-query"

import { useGlobalLoaderStore } from "~/stores/global-loader.store"

/**
 * `useMutation` + the global API loader (ported from hrm-cms-fe). Every
 * create / update / delete (POST, PUT, PATCH, DELETE) goes through it, so the
 * loader always shows while the call runs: there is no opt-out.
 */
const useMutationApi = <
  TData = unknown,
  TError = Error,
  TVariables = void,
  TContext = unknown,
>(
  options: UseMutationOptions<TData, TError, TVariables, TContext>
): UseMutationResult<TData, TError, TVariables, TContext> => {
  const startLoading = useGlobalLoaderStore((state) => state.startLoading)
  const stopLoading = useGlobalLoaderStore((state) => state.stopLoading)

  return useMutation({
    ...options,
    mutationFn: async (variables, context) => {
      startLoading()
      try {
        return await options.mutationFn!(variables, context)
      } finally {
        stopLoading()
      }
    },
  })
}

export default useMutationApi
