import type { IApiPagination, IApiResponse } from "~/shared/models/common.model"

/**
 * Resolves like an API call so screens are built against the real contract.
 * TODO(assumption): swap each service to `axiosClient` once the API exists.
 */
export function mockResponse<T>(
  data: T,
  delay = 250
): Promise<IApiResponse<T>> {
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({ data: structuredClone(data), message: "OK", status: 200 }),
      delay
    )
  )
}

export function mockError(
  message: string,
  status = 400,
  delay = 250
): Promise<never> {
  return new Promise((_, reject) =>
    setTimeout(
      () => reject(Object.assign(new Error(message), { status })),
      delay
    )
  )
}

/** 1-based page slice. */
export function paginate<T>(items: T[], page = 1, size = 8): IApiPagination<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / size))
  const current = Math.min(Math.max(page, 1), totalPages)
  return {
    content: items.slice((current - 1) * size, current * size),
    page: current,
    size,
    totalElements: items.length,
    totalPages,
  }
}

export const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`
