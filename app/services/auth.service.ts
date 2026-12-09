import axiosClient from "~/configs/axios.config"
import { API_AUTH, AUTH_GRANT_TYPE } from "~/shared/constants/api.constant"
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
  /** Revokes the refresh token on the server (needs the access token). */
  Logout: async (): Promise<void> => {
    return await axiosClient.post(API_AUTH.LOGOUT_URL)
  },
  GetCurrentUser: async (): Promise<IAuthUser> => {
    return await axiosClient.get(API_AUTH.USER_URL)
  },
}
