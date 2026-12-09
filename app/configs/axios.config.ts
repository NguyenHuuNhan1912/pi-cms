import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios"
import axios from "axios"
import { toast } from "~/lib/toast"
import { caseHelper } from "~/helpers/case.helper"
import cookieHelper from "~/helpers/cookie.helper"
import errorHelper from "~/helpers/error.helper"
import { supabaseHelper } from "~/helpers/supabase.helper"
import i18n from "~/lib/i18n"
import { API_AUTH, AUTH_GRANT_TYPE } from "~/shared/constants/api.constant"
import { PATHS } from "~/shared/constants/routes.constant"
import { ELanguage } from "~/shared/enums/common.enum"
import type { ISession } from "~/shared/models/auth.modal"

declare module "axios" {
  interface AxiosRequestConfig {
    /**
     * PostgREST list: send `Prefer: count=exact` and resolve to
     * `{ rows, total }` (total read from `Content-Range`) instead of the rows.
     */
    withCount?: boolean
  }
}

const TIMEOUT = 2 * 60 * 1000

const configs: AxiosRequestConfig = {
  baseURL: import.meta.env.VITE_SUPABASE_URL,
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": "no-cache",
    apiKey: import.meta.env.VITE_SUPABASE_API_KEY,
  },
  timeout: TIMEOUT,
}

const axiosClient: AxiosInstance = axios.create(configs)
export const publicAxiosClient: AxiosInstance = axios.create(configs)

/** Sign-in and refresh share this URL: never retry or toast on it. */
const isTokenRequest = (url?: string) =>
  Boolean(url?.includes(API_AUTH.TOKEN_URL))

// ---------- Request: camelCase → snake_case ----------
axiosClient.interceptors.request.use(
  async (request: InternalAxiosRequestConfig) => {
    const authorization = cookieHelper.getAccessToken()
    request.headers.set("Accept-Language", i18n.language ?? ELanguage.Vi)
    if (authorization) {
      request.headers.set("Authorization", `Bearer ${authorization}`)
    }
    if (request.withCount) {
      const prefer = request.headers.get("Prefer")
      request.headers.set(
        "Prefer",
        prefer ? `${prefer},count=exact` : "count=exact"
      )
    }

    // Plain objects only: FormData, Blob, strings… are sent as they are
    if (caseHelper.isPlainObject(request.data) || Array.isArray(request.data)) {
      request.data = caseHelper.keysToSnake(request.data)
    }
    if (caseHelper.isPlainObject(request.params)) {
      request.params = caseHelper.keysToSnake(request.params)
    }
    return request
  }
)

// ---------- Refresh: one request at a time ----------
let refreshPromise: Promise<ISession> | null = null

const refreshSession = () => {
  refreshPromise ??= (
    axiosClient.post(
      API_AUTH.TOKEN_URL,
      { refreshToken: cookieHelper.getRefreshToken() },
      { params: { grantType: AUTH_GRANT_TYPE.REFRESH_TOKEN } }
    ) as Promise<ISession>
  ).finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

// ---------- Response: snake_case → camelCase ----------
axiosClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const data = caseHelper.keysToCamel(response.data)
    if (!response.config.withCount) return data
    const rows = Array.isArray(data) ? data : []
    return {
      rows,
      total: supabaseHelper.parseContentRange(
        response.headers["content-range"],
        rows.length
      ),
    }
  },
  async (error) => {
    const originalRequest = error?.config

    // Request with responseType 'blob' (download file) -> error body is also a Blob, parse it back to JSON
    const responseData = error?.response?.data
    if (
      responseData instanceof Blob &&
      responseData.type.includes("application/json")
    ) {
      try {
        error.response.data = JSON.parse(await responseData.text())
      } catch {
        // Keep original blob if body is not valid JSON
      }
    }

    // Error bodies are camelCased too: Supabase sends `error_code`, `msg`
    const data = caseHelper.keysToCamel(error?.response?.data)

    // Error code: Supabase Auth → `errorCode`, PostgREST / own API → `code`
    const errorCode = data?.errorCode ?? data?.code
    // Message
    const errorMessage =
      errorHelper.getErrorMessage(
        errorCode,
        data?.message ?? data?.msg,
        data?.data
      ) || errorHelper.getDefaultErrorMessage(error?.status)

    // Unauthorized → refresh the session once, then replay the request
    if (
      error?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isTokenRequest(originalRequest.url) &&
      cookieHelper.getRefreshToken()
    ) {
      try {
        originalRequest._retry = true
        const session = await refreshSession()
        cookieHelper.setSession(session)
        originalRequest.headers.Authorization = `Bearer ${session.accessToken}`
        return axiosClient(originalRequest)
      } catch {
        cookieHelper.clearSession()
        toast.error(errorMessage)
        window.location.href = PATHS.LOGIN
        return Promise.reject(data)
      }
    }

    // Expected errors (or sign-in): the screen shows them, no toast
    if (
      isTokenRequest(originalRequest?.url) ||
      errorHelper.getErrorExpect().includes(errorCode)
    ) {
      return Promise.reject(data)
    }

    // Last case
    toast.error(errorMessage)
    return Promise.reject(data)
  }
)
export default axiosClient
