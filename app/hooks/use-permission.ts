import { useProfile } from "~/hooks/apis/use-auth-api"
import { ERole } from "~/shared/enums/common.enum"

/**
 * What the signed-in user may do. `admin` (from `app_metadata.role`) creates,
 * edits and deletes; a `user` only reads lists and details.
 *
 * This only shapes the UI: Supabase RLS policies must enforce the same rule.
 * While the profile loads `canManage` is `false`, so write actions appear
 * once the role is known instead of flashing for read-only users.
 */
export function usePermission() {
  const { data: profile, isLoading } = useProfile()
  const role = profile?.role ?? ERole.User
  return {
    role,
    isAdmin: role === ERole.Admin,
    /** Create / update / delete anything. */
    canManage: role === ERole.Admin,
    /** The role is still unknown. */
    isLoading,
    profile,
  }
}
