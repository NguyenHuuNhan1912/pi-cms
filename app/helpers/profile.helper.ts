import { ERole } from "~/shared/enums/common.enum"
import type { IAuthUser, IProfile } from "~/shared/models/auth.modal"

/** `app_metadata.role === "admin"` → admin; missing or anything else → user. */
const getRole = (user: IAuthUser): ERole =>
  user.appMetadata?.role === ERole.Admin ? ERole.Admin : ERole.User

/** Same fills as the mock users; dark text is picked by `getAvatarTextColor`. */
const AVATAR_COLORS = [
  "#00A76F",
  "#8E33FF",
  "#FFAB00",
  "#00B8D9",
  "#FF5630",
  "#007867",
] as const

/** "Nguyen Huu Nhan" → "NN", "nhan" → "NH". */
const getInitials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "?"
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

/** Stable color per user: the same person always gets the same fill. */
const getAvatarColor = (seed: string) => {
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

/**
 * Supabase user (already camelCased) → what the UI shows.
 * Google fills `fullName` / `avatarUrl` (or `name` / `picture`); GitHub fills
 * `userName` and only has `fullName` when the account set one; email sign-up
 * may have neither, so the name falls back to the part before the @.
 */
const toProfile = (user: IAuthUser): IProfile => {
  const metadata = user.userMetadata ?? {}
  const email = user.email ?? ""
  const name =
    metadata.fullName?.trim() ||
    metadata.name?.trim() ||
    metadata.userName?.trim() ||
    metadata.preferredUsername?.trim() ||
    email.split("@")[0] ||
    email

  return {
    id: user.id,
    email,
    name,
    initials: getInitials(name),
    avatarUrl: metadata.avatarUrl || metadata.picture || undefined,
    avatarColor: getAvatarColor(user.id),
    role: getRole(user),
    provider: user.appMetadata?.provider,
    createdAt: user.createdAt,
  }
}

export const profileHelper = {
  getInitials,
  getAvatarColor,
  getRole,
  toProfile,
}
