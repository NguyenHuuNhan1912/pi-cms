import { useTranslation } from "react-i18next"

import { useProfile } from "~/hooks/apis/use-auth-api"
import { profileHelper } from "~/helpers/profile.helper"

/** What an avatar + name needs. */
export interface IDisplayUser {
  id: string
  name: string
  initials: string
  avatarColor: string
  avatarUrl?: string
}

/**
 * Who `created_by` is. Only the signed-in user's name is known here:
 * `auth.users` is not readable through the REST API.
 * TODO(assumption): a `public.profiles` table (id, name, avatar) would let
 * every author show by name.
 */
export function useSnippetAuthor() {
  const { t } = useTranslation("snippets")
  const { data: profile } = useProfile()

  return (createdBy: string | null | undefined): IDisplayUser | undefined => {
    if (!createdBy) return undefined
    if (profile && profile.id === createdBy) return profile
    return {
      id: createdBy,
      name: t("author.otherMember"),
      initials: "?",
      avatarColor: profileHelper.getAvatarColor(createdBy),
    }
  }
}
