import Cookies from "js-cookie"

import type { IToken } from "~/shared/models/auth.modal"

const COOKIE_KEYS = {
  ACCESS_TOKEN: "token",
  REFRESH_TOKEN: "refreshToken",
  ROLE_CODE: "roleCode",
  /** "1" when the user ticked "Remember me": refreshed tokens keep the long expiry. */
  REMEMBER: "remember",
} as const

/** "Remember me" keeps the session for 30 days; otherwise until the browser closes. */
export const REMEMBER_DAYS = 30

const cookieHelper = {
  setValueIntoKey(key: string, value: string, expires?: number | Date) {
    Cookies.set(key, value, { expires, sameSite: "lax", secure: isHttps() })
  },
  getValueFromKey(key: string) {
    return Cookies.get(key) ?? ""
  },
  setAccessToken(token: string, expires?: number | Date) {
    this.setValueIntoKey(COOKIE_KEYS.ACCESS_TOKEN, token, expires)
  },
  setRefreshToken(refreshToken: string, expires?: number | Date) {
    this.setValueIntoKey(COOKIE_KEYS.REFRESH_TOKEN, refreshToken, expires)
  },
  getAccessToken() {
    return this.getValueFromKey(COOKIE_KEYS.ACCESS_TOKEN)
  },
  getRefreshToken() {
    return this.getValueFromKey(COOKIE_KEYS.REFRESH_TOKEN)
  },
  removeAccessToken() {
    Cookies.remove(COOKIE_KEYS.ACCESS_TOKEN)
  },
  removeRefreshToken() {
    Cookies.remove(COOKIE_KEYS.REFRESH_TOKEN)
  },

  /**
   * Saves both tokens. `remember` defaults to the choice made at login, so a
   * token refresh keeps the same lifetime.
   */
  setSession({ accessToken, refreshToken }: IToken, rememberMe?: boolean) {
    const remember =
      rememberMe ?? this.getValueFromKey(COOKIE_KEYS.REMEMBER) === "1"
    const expires = remember ? REMEMBER_DAYS : undefined
    if (accessToken) this.setAccessToken(accessToken, expires)
    if (refreshToken) this.setRefreshToken(refreshToken, expires)
    if (remember) this.setValueIntoKey(COOKIE_KEYS.REMEMBER, "1", expires)
    else Cookies.remove(COOKIE_KEYS.REMEMBER)
  },
  clearSession() {
    this.removeAccessToken()
    this.removeRefreshToken()
    Cookies.remove(COOKIE_KEYS.REMEMBER)
  },
  hasSession() {
    return Boolean(this.getAccessToken() || this.getRefreshToken())
  },
}

function isHttps() {
  return typeof window !== "undefined" && window.location.protocol === "https:"
}

export default cookieHelper
