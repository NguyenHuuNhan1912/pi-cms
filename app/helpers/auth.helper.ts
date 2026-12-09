import { redirect } from "react-router"

import cookieHelper from "~/helpers/cookie.helper"
import { PATHS } from "~/shared/constants/routes.constant"

/** `PRIVATE`: signed-in users only · `AUTH_ONLY`: guests only (login page). */
export type TProtected = "PRIVATE" | "AUTH_ONLY"

export const authHelper = {
  /** Use in a `clientLoader`: returns a redirect, or `null` to render the route. */
  handleProtectedRoute: (type: TProtected, request?: Request) => {
    const signedIn = cookieHelper.hasSession()

    switch (type) {
      case "PRIVATE": {
        if (signedIn) return null
        // Come back to the same page after signing in
        const url = request ? new URL(request.url) : null
        const from = url ? `${url.pathname}${url.search}` : ""
        return redirect(
          from && from !== PATHS.DASHBOARD
            ? `${PATHS.LOGIN}?redirectTo=${encodeURIComponent(from)}`
            : PATHS.LOGIN
        )
      }
      case "AUTH_ONLY":
        return signedIn ? redirect(PATHS.DASHBOARD) : null
    }
  },

  /** Where to go after login: `?redirectTo=` when it is a /dashboard path, else /dashboard. */
  getRedirectAfterLogin: (searchParams: URLSearchParams) => {
    const target = searchParams.get("redirectTo") ?? ""
    return target.startsWith(PATHS.DASHBOARD) ? target : PATHS.DASHBOARD
  },
}
