import axiosClient from "~/configs/axios.config"
import {
  API_AUTH,
  AUTH_GRANT_TYPE,
  type TOAuthProvider,
} from "~/shared/constants/api.constant"
import type {
  IAuthUser,
  ILoginPayload,
  ISession,
} from "~/shared/models/auth.modal"

/**
 * Supabase Auth. Responses reach here already camelCased
 * (`access_token` → `accessToken`) by the axios interceptor.
 */
export const AuthService = {
  Login: async (payload: ILoginPayload): Promise<ISession> => {
    return await axiosClient.post(API_AUTH.TOKEN_URL, payload, {
      params: { grantType: AUTH_GRANT_TYPE.PASSWORD },
    })
  },
  RefreshToken: async (refreshToken: string): Promise<ISession> => {
    return await axiosClient.post(
      API_AUTH.TOKEN_URL,
      { refreshToken },
      { params: { grantType: AUTH_GRANT_TYPE.REFRESH_TOKEN } }
    )
  },
  /**
   * URL of Supabase's OAuth entry point. Open it with `window.location`:
   * Supabase sends the user to Google, then back to `redirectTo?code=…`.
   * The Google client ID / secret live in Supabase, never in this app.
   */
  GetOAuthUrl: (params: {
    provider: TOAuthProvider
    redirectTo: string
    codeChallenge: string
  }): string => {
    const url = new URL(
      API_AUTH.AUTHORIZE_URL,
      `${import.meta.env.VITE_SUPABASE_URL.replace(/\/?$/, "/")}`
    )
    url.search = new URLSearchParams({
      provider: params.provider,
      redirect_to: params.redirectTo,
      code_challenge: params.codeChallenge,
      code_challenge_method: "s256",
    }).toString()
    return url.toString()
  },
  /** Trades the `?code=` from the OAuth redirect (+ PKCE verifier) for a session. */
  ExchangeCodeForSession: async (
    authCode: string,
    codeVerifier: string
  ): Promise<ISession> => {
    return await axiosClient.post(
      API_AUTH.TOKEN_URL,
      { authCode, codeVerifier },
      { params: { grantType: AUTH_GRANT_TYPE.PKCE } }
    )
  },
  /** Revokes the refresh token on the server (needs the access token). */
  Logout: async (): Promise<void> => {
    return await axiosClient.post(API_AUTH.LOGOUT_URL)
  },
  /**
   * Signed-in user (`GET /auth/v1/user`, needs the access token).
   * Supabase answers in snake_case (`IAuthUserResponse`); the axios response
   * interceptor runs `caseHelper.keysToCamel` on it, so this resolves to the
   * camelCase `IAuthUser` (`userMetadata.fullName`, `appMetadata.provider`…).
   */
  GetProfile: async (): Promise<IAuthUser> => {
    return await axiosClient.get(API_AUTH.USER_URL)
  },
}
