import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"

import useMutationApi from "~/hooks/use-mutation-api"
import { createDetailApiHook } from "~/hooks/use-query-api"

import cookieHelper from "~/helpers/cookie.helper"
import { oauthHelper } from "~/helpers/oauth.helper"
import { profileHelper } from "~/helpers/profile.helper"
import { toast } from "~/lib/toast"
import { AuthService } from "~/services/auth.service"
import type { TOAuthProvider } from "~/shared/constants/api.constant"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"
import { PATHS } from "~/shared/constants/routes.constant"
import { useGlobalLoaderStore } from "~/stores/global-loader.store"
import type {
  IAuthError,
  ILoginPayload,
  ISession,
} from "~/shared/models/auth.modal"

/** `GET /auth/v1/user` → camelCased `IAuthUser` (raw Supabase user). */
export const useGetProfileApi = createDetailApiHook(
  QUERY_KEY.AUTH.PROFILE,
  () => AuthService.GetProfile()
)

/** Signed-in user for the header / profile menu, mapped to `IProfile`. */
export function useProfile() {
  return useGetProfileApi({
    options: {
      select: profileHelper.toProfile,
      enabled: cookieHelper.hasSession(),
      staleTime: 5 * 60_000,
    },
  })
}

interface ILoginVariables extends ILoginPayload {
  /** Keep the session for 30 days instead of until the browser closes. */
  remember?: boolean
}

/** Signs in with Supabase and stores the tokens in cookies. */
export function useLogin() {
  return useMutationApi<ISession, IAuthError | undefined, ILoginVariables>({
    mutationFn: ({ email, password }) => AuthService.Login({ email, password }),
    onSuccess: (session, { remember }) => {
      cookieHelper.setSession(session, remember)
    },
  })
}

interface IOAuthLoginVariables {
  provider: TOAuthProvider
  /** Where to land after the callback, e.g. `/dashboard/snippets`. */
  redirectTo: string
  remember: boolean
}

/**
 * Leaves for the OAuth provider (Google…) through Supabase. The session is
 * created on `/auth/callback` when the user comes back.
 */
export function useOAuthLogin() {
  const startLoading = useGlobalLoaderStore((state) => state.startLoading)
  const stopLoading = useGlobalLoaderStore((state) => state.stopLoading)

  // The loader stays on until the browser has left for the provider
  const mutation = useMutation<void, Error, IOAuthLoginVariables>({
    mutationFn: async ({ provider, redirectTo, remember }) => {
      startLoading()
      try {
        const { codeVerifier, codeChallenge } =
          await oauthHelper.createPkcePair()
        oauthHelper.savePending({
          provider,
          codeVerifier,
          redirectTo,
          remember,
        })
        window.location.assign(
          AuthService.GetOAuthUrl({
            provider,
            redirectTo: `${window.location.origin}${PATHS.AUTH_CALLBACK}`,
            codeChallenge,
          })
        )
      } catch (error) {
        stopLoading()
        throw error
      }
    },
  })

  // Back button from Google restores this page from bfcache: drop the
  // spinner and the loader
  const { reset } = mutation
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      reset()
      useGlobalLoaderStore.setState({ pending: 0 })
    }
    window.addEventListener("pageshow", onPageShow)
    return () => window.removeEventListener("pageshow", onPageShow)
  }, [reset])

  return mutation
}

/**
 * Revokes the session, clears cookies and cache, then goes to the login page.
 * The local session ends even if the server call fails.
 */
export function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutationApi({
    mutationFn: () => AuthService.Logout(),
    onSettled: () => {
      cookieHelper.clearSession()
      queryClient.clear()
      navigate(PATHS.LOGIN, { replace: true })
      toast.success(t("toast.loggedOut"))
    },
  })
}
