import { STORAGE_KEYS } from "~/shared/constants/common.constant"
import type { TOAuthProvider } from "~/shared/constants/api.constant"

/** Saved before leaving for the provider, read once on `/auth/callback`. */
interface IPendingOAuth {
  provider: TOAuthProvider
  codeVerifier: string
  redirectTo: string
  remember: boolean
}

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")

/**
 * PKCE (RFC 7636): a random verifier stays in this tab, only its SHA-256
 * challenge goes to Supabase. The `?code=` that comes back is useless without
 * the verifier, and tokens never appear in the URL.
 */
const createPkcePair = async () => {
  const codeVerifier = base64Url(crypto.getRandomValues(new Uint8Array(48)))
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(codeVerifier)
  )
  return { codeVerifier, codeChallenge: base64Url(new Uint8Array(digest)) }
}

export const oauthHelper = {
  createPkcePair,

  savePending(pending: IPendingOAuth) {
    sessionStorage.setItem(STORAGE_KEYS.OAUTH, JSON.stringify(pending))
  },

  /** Returns the pending sign-in and removes it: a code can be exchanged once. */
  consumePending(): IPendingOAuth | null {
    const raw = sessionStorage.getItem(STORAGE_KEYS.OAUTH)
    sessionStorage.removeItem(STORAGE_KEYS.OAUTH)
    if (!raw) return null
    try {
      return JSON.parse(raw) as IPendingOAuth
    } catch {
      return null
    }
  },
}
