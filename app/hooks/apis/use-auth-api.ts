import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import cookieHelper from "~/helpers/cookie.helper"
import { AuthService } from "~/services/auth.service"
import { PATHS } from "~/shared/constants/routes.constant"
import type {
  IAuthError,
  ILoginPayload,
  ISession,
} from "~/shared/models/auth.modal"

interface ILoginVariables extends ILoginPayload {
  /** Keep the session for 30 days instead of until the browser closes. */
  remember?: boolean
}

/** Signs in with Supabase and stores the tokens in cookies. */
export function useLogin() {
  return useMutation<ISession, IAuthError | undefined, ILoginVariables>({
    mutationFn: ({ email, password }) => AuthService.Login({ email, password }),
    onSuccess: (session, { remember }) => {
      cookieHelper.setSession(session, remember)
    },
  })
}

/** Revokes the session, clears cookies and cache, then goes to the login page. */
export function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => AuthService.Logout(),
    onSettled: () => {
      cookieHelper.clearSession()
      queryClient.clear()
      navigate(PATHS.LOGIN, { replace: true })
    },
  })
}
