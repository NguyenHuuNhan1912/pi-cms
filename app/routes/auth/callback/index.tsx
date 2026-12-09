import { redirect } from "react-router"
import { toast } from "~/lib/toast"

import cookieHelper from "~/helpers/cookie.helper"
import { oauthHelper } from "~/helpers/oauth.helper"
import i18n from "~/lib/i18n"
import { AuthService } from "~/services/auth.service"
import { PATHS } from "~/shared/constants/routes.constant"

import type { Route } from "./+types/index"

const backToLogin = (
  reason: string,
  pending?: { provider: string; redirectTo: string } | null
) => {
  const params = new URLSearchParams({ oauthError: reason })
  // Lets the login page name the provider ("Couldn't sign in with GitHub")
  if (pending?.provider) params.set("oauthProvider", pending.provider)
  if (pending?.redirectTo && pending.redirectTo !== PATHS.DASHBOARD)
    params.set("redirectTo", pending.redirectTo)
  return redirect(`${PATHS.LOGIN}?${params}`)
}

/**
 * Google / GitHub → Supabase → `/auth/callback?code=…` (or `?error=…`).
 * Runs once per navigation (a loader, not an effect), which matters because a
 * code can only be exchanged once.
 */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const params = new URL(request.url).searchParams
  const pending = oauthHelper.consumePending()
  const code = params.get("code")
  const error = params.get("error")

  if (error) return backToLogin(error, pending)
  // No code, or this tab didn't start the sign-in (verifier missing)
  if (!code || !pending) return backToLogin("missing_code")

  try {
    const session = await AuthService.ExchangeCodeForSession(
      code,
      pending.codeVerifier
    )
    cookieHelper.setSession(session, pending.remember)
    toast.success(i18n.t("auth:toast.loginSuccess"))
    return redirect(
      pending.redirectTo.startsWith(PATHS.DASHBOARD)
        ? pending.redirectTo
        : PATHS.DASHBOARD
    )
  } catch {
    return backToLogin("exchange_failed", pending)
  }
}

/** Shown while the code is exchanged (on first load the root HydrateFallback shows). */
function SigningIn() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background">
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-2 border-border border-t-brand"
      />
      <p role="status" className="text-body text-muted-foreground">
        {i18n.t("auth:callback.loading")}
      </p>
    </div>
  )
}

export default function AuthCallbackPage() {
  return <SigningIn />
}
