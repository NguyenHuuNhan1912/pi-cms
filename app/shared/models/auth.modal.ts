import type { TCamelKeys } from "~/helpers/case.helper"
import type { ERole } from "~/shared/enums/common.enum"

export interface ILoginPayload {
  email: string
  password: string
}

export interface IToken {
  accessToken?: string
  refreshToken?: string
}

/** Raw `GET /auth/v1/user` body, exactly as Supabase sends it (snake_case). */
export interface IAuthUserResponse {
  id: string
  aud?: string
  role?: string
  email?: string
  phone?: string
  email_confirmed_at?: string
  last_sign_in_at?: string
  created_at?: string
  updated_at?: string
  user_metadata?: {
    full_name?: string
    name?: string
    avatar_url?: string
    picture?: string
    /** GitHub login, e.g. `octocat` (GitHub has no `full_name` if unset). */
    user_name?: string
    preferred_username?: string
    [key: string]: unknown
  }
  app_metadata?: {
    provider?: string
    providers?: string[]
    /** `"admin"` grants write access; set from the Supabase dashboard / SQL. */
    role?: string
    [key: string]: unknown
  }
}

/**
 * The same user after `caseHelper.keysToCamel` (run by the axios interceptor):
 * `user_metadata.full_name` → `userMetadata.fullName`, …
 */
export type IAuthUser = TCamelKeys<IAuthUserResponse>

/** What the UI shows for the signed-in user (header, profile menu). */
export interface IProfile {
  id: string
  email: string
  name: string
  initials: string
  avatarUrl?: string
  /** Initials background when there is no photo; stable per user id. */
  avatarColor: string
  /** From `app_metadata.role`: `admin` → admin, anything else → user. */
  role: ERole
  /** `google`, `email`… */
  provider?: string
  createdAt?: string
}

/**
 * Supabase session returned by `POST /auth/v1/token`
 * (raw: `access_token`, `refresh_token`, `expires_in`, `expires_at`, …).
 */
export interface ISession extends IToken {
  accessToken: string
  refreshToken: string
  tokenType?: string
  /** Seconds until the access token expires. */
  expiresIn?: number
  /** Unix time (seconds) the access token expires at. */
  expiresAt?: number
  user?: IAuthUser
}

/** Error body from Supabase Auth, camelCased. */
export interface IAuthError {
  code?: number
  errorCode?: string
  msg?: string
  message?: string
}
