export interface ILoginPayload {
  email: string
  password: string
}

export interface IToken {
  accessToken?: string
  refreshToken?: string
}

/** Supabase `user` object, already camelCased by the axios interceptor. */
export interface IAuthUser {
  id: string
  aud?: string
  role?: string
  email?: string
  phone?: string
  emailConfirmedAt?: string
  lastSignInAt?: string
  createdAt?: string
  updatedAt?: string
  appMetadata?: Record<string, unknown>
  userMetadata?: Record<string, unknown>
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
