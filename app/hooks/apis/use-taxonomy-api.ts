import {
  MOCK_CATEGORIES,
  MOCK_TAGS,
  MOCK_USERS,
} from "~/shared/constants/mock-common.constant"

/**
 * Synchronous lookups for shared reference data (categories, tags, users).
 * TODO(assumption): become `useQuery` hooks once taxonomy endpoints exist.
 */
export function useLookups() {
  return {
    categories: MOCK_CATEGORIES,
    tags: MOCK_TAGS,
    users: MOCK_USERS,
    getCategory: (id: string) => MOCK_CATEGORIES.find((item) => item.id === id),
    getUser: (id: string) => MOCK_USERS.find((item) => item.id === id),
  }
}
