import { useState } from "react"
import { cn } from "~/lib/utils"

import { commonHelper } from "~/helpers/common.helper"
import type { IUser } from "~/shared/models/common.model"

const SIZES = {
  xs: "size-6 text-[10px]",
  sm: "size-7 text-[11px]",
  md: "size-8 text-xs",
  lg: "size-9 text-[13px]",
  xl: "size-16 text-xl",
} as const

interface IUserAvatarProps {
  user: Pick<IUser, "name" | "initials" | "avatarColor"> & {
    /** Photo (e.g. Google avatar); initials show while it fails or is missing. */
    avatarUrl?: string
  }
  size?: keyof typeof SIZES
  /** Adds a ring in the surface color, for stacked avatars. */
  ringed?: boolean
  className?: string
}

/** Photo, or initials on the user's color (dark text on light fills for AA). */
export function UserAvatar({
  user,
  size = "md",
  ringed,
  className,
}: IUserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string>()
  const photo = user.avatarUrl && user.avatarUrl !== failedUrl

  if (photo) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        // Google photos refuse hotlinks that send a Referer
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(user.avatarUrl)}
        className={cn(
          "shrink-0 rounded-full object-cover",
          SIZES[size],
          ringed && "ring-2 ring-card",
          className
        )}
      />
    )
  }

  return (
    <span
      role="img"
      aria-label={user.name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none",
        SIZES[size],
        ringed && "ring-2 ring-card",
        className
      )}
      style={{
        background: user.avatarColor,
        color: commonHelper.getAvatarTextColor(user.avatarColor),
      }}
    >
      {user.initials}
    </span>
  )
}

interface IAvatarStackProps {
  users: Pick<IUser, "id" | "name" | "initials" | "avatarColor">[]
  size?: keyof typeof SIZES
  className?: string
}

export function AvatarStack({
  users,
  size = "sm",
  className,
}: IAvatarStackProps) {
  return (
    <span className={cn("inline-flex items-center -space-x-2", className)}>
      {users.map((user) => (
        <UserAvatar key={user.id} user={user} size={size} ringed />
      ))}
    </span>
  )
}
