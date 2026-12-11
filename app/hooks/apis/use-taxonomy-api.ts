import {
  useCategoryList,
  useCollectionList,
  useTagList,
} from "~/hooks/apis/use-taxonomy-manage-api"
import { MOCK_USERS } from "~/shared/constants/mock-common.constant"

/**
 * Shared reference data: categories, collections and tags come from
 * Supabase (cached, same queries as the taxonomy page); empty while loading.
 * TODO(assumption): `users` stay mock data for Tips / Components until a
 * profiles table exists.
 */
export function useLookups() {
  const { data: categories = [], isLoading: categoriesLoading } =
    useCategoryList()
  const { data: collections = [], isLoading: collectionsLoading } =
    useCollectionList()
  const { data: tags = [] } = useTagList()

  return {
    categories,
    collections,
    tags,
    users: MOCK_USERS,
    isLoading: categoriesLoading || collectionsLoading,
    getCategory: (id: string) => categories.find((item) => item.id === id),
    getCollection: (id: string | null | undefined) =>
      id ? collections.find((item) => item.id === id) : undefined,
    getUser: (id: string) => MOCK_USERS.find((item) => item.id === id),
  }
}
