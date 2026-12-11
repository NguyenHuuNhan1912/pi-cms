import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router"

import { usePermission } from "~/hooks/use-permission"
import { PATHS } from "~/shared/constants/routes.constant"
import { EUserRole } from "~/shared/enums/common.enum"

interface IRequireAdminProps {
  /** Shown on the 403 page, e.g. `snippets:write`. */
  permission: string
  /** Rendered while the role is loading. */
  fallback?: ReactNode
  children: ReactNode
}

/**
 * Renders `children` for admins only; a read-only user typing a create / edit
 * URL lands on the 403 page instead.
 */
export function RequireAdmin({
  permission,
  fallback = null,
  children,
}: IRequireAdminProps) {
  const { canManage, isLoading } = usePermission()
  const { pathname } = useLocation()

  if (isLoading) return fallback
  if (!canManage) {
    const params = new URLSearchParams({
      from: pathname,
      role: EUserRole.Admin,
      permission,
    })
    return <Navigate to={`${PATHS.FORBIDDEN}?${params}`} replace />
  }
  return children
}
