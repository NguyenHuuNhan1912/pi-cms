import { redirect } from "react-router"

import cookieHelper from "~/helpers/cookie.helper"
import { PATHS } from "~/shared/constants/routes.constant"
import { EUserRole } from "~/shared/enums/common.enum"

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

  /**
   * Redirect to the 403 page from a `clientLoader`, e.g.
   * `if (role !== EUserRole.Admin) return authHelper.redirectForbidden(request, { requiredRole: EUserRole.Admin, permission: "users:read" })`.
   */
  redirectForbidden: (
    request: Request,
    options: { requiredRole?: EUserRole; permission?: string } = {}
  ) => {
    const url = new URL(request.url)
    const params = new URLSearchParams({ from: url.pathname })
    if (options.requiredRole) params.set("role", options.requiredRole)
    if (options.permission) params.set("permission", options.permission)
    return redirect(`${PATHS.FORBIDDEN}?${params}`)
  },

  /** Reads what `redirectForbidden` put in the URL; unknown values are dropped. */
  getForbiddenParams: (searchParams: URLSearchParams) => {
    const role = searchParams.get("role")
    const from = searchParams.get("from") ?? ""
    return {
      from: from.startsWith("/") ? from : "",
      requiredRole: Object.values(EUserRole).includes(role as EUserRole)
        ? (role as EUserRole)
        : EUserRole.Admin,
      permission: searchParams.get("permission") ?? "",
    }
  },

  /** Where to go after login: `?redirectTo=` when it is a /dashboard path, else /dashboard. */
  getRedirectAfterLogin: (searchParams: URLSearchParams) => {
    const target = searchParams.get("redirectTo") ?? ""
    return target.startsWith(PATHS.DASHBOARD) ? target : PATHS.DASHBOARD
  },
}
