import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon, CircleAlertIcon, MailIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { useNavigate, useSearchParams } from "react-router"
import { toast } from "~/lib/toast"

import { GitHubIcon } from "~/components/common/github-icon"
import { GoogleIcon } from "~/components/common/google-icon"
import FormField from "~/components/forms/form-field"
import FormPasswordField from "~/components/forms/form-password-field"
import { Button } from "~/components/ui/button"
import { Checkbox } from "~/components/ui/checkbox"
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import { authHelper } from "~/helpers/auth.helper"
import {
  LOGIN_DEFAULT_VALUES,
  loginSchema,
  type TLoginFormValues,
} from "~/helpers/schemas/auth.schema"
import { useLogin, useOAuthLogin } from "~/hooks/apis/use-auth-api"
import {
  isOAuthProvider,
  OAUTH_PROVIDER,
  OAUTH_PROVIDER_LABEL,
  type TOAuthProvider,
} from "~/shared/constants/api.constant"
import { EErrorCode } from "~/shared/enums/common.enum"
import { ELoginFormKey } from "~/shared/enums/form.enum"
import type { IAuthError } from "~/shared/models/auth.modal"

/** Supabase `error_code`s with their own message; anything else → `default`. */
const KNOWN_ERRORS = new Set<EErrorCode>([
  EErrorCode.InvalidCredentials,
  EErrorCode.EmailNotConfirmed,
  EErrorCode.UserBanned,
  EErrorCode.RateLimit,
])

const getErrorKey = (error?: IAuthError) =>
  error?.errorCode && KNOWN_ERRORS.has(error.errorCode as EErrorCode)
    ? error.errorCode
    : "default"

/** `?oauthError=` from /auth/callback: cancelled on the provider's screen, or anything else. */
const getOAuthErrorKey = (reason: string) =>
  reason === "access_denied" ? "oauth_cancelled" : "oauth_failed"

const LoginForm = () => {
  const { t } = useTranslation("auth")
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const login = useLogin()
  const oauthLogin = useOAuthLogin()
  const oauthError = searchParams.get("oauthError")
  const oauthErrorProvider = searchParams.get("oauthProvider")

  const form = useForm<TLoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: LOGIN_DEFAULT_VALUES,
    mode: "onTouched",
  })

  const onSubmit = (values: TLoginFormValues) => {
    login.mutate(values, {
      onSuccess: () => {
        toast.success(t("toast.loginSuccess"))
        navigate(authHelper.getRedirectAfterLogin(searchParams), {
          replace: true,
        })
      },
      onError: () => {
        // Keep the email, clear the password and put the cursor back in it
        form.resetField(ELoginFormKey.Password)
        form.setFocus(ELoginFormKey.Password)
      },
    })
  }

  const onOAuth = (provider: TOAuthProvider) => {
    oauthLogin.mutate({
      provider,
      redirectTo: authHelper.getRedirectAfterLogin(searchParams),
      remember: form.getValues(ELoginFormKey.Remember),
    })
  }

  // Password errors win; a Google error shows until the next attempt
  const errorKey = login.isError
    ? getErrorKey(login.error ?? undefined)
    : oauthError && login.isIdle && oauthLogin.isIdle
      ? getOAuthErrorKey(oauthError)
      : null
  const oauthBusy = oauthLogin.isPending || oauthLogin.isSuccess
  const busy = login.isPending || oauthBusy
  // Provider named in the OAuth error ("Couldn't sign in with GitHub")
  const errorProvider = isOAuthProvider(oauthErrorProvider)
    ? OAUTH_PROVIDER_LABEL[oauthErrorProvider]
    : t("form.oauthFallback")

  const renderOAuthButton = (
    provider: TOAuthProvider,
    Icon: (props: { className?: string }) => React.ReactNode
  ) => {
    const redirecting = oauthBusy && oauthLogin.variables?.provider === provider
    const label = OAUTH_PROVIDER_LABEL[provider]
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => onOAuth(provider)}
        disabled={busy}
        loading={redirecting}
        aria-label={t("form.oauth", { provider: label })}
        className="h-11 w-full gap-2.5 text-sm font-medium shadow-sm"
      >
        {!redirecting && <Icon className="size-[18px]" />}
        {redirecting ? t("form.oauthRedirecting") : label}
      </Button>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {errorKey && (
        <div
          role="alert"
          className="flex gap-3 rounded-[10px] bg-error-bg px-4 py-3.5"
        >
          <CircleAlertIcon
            aria-hidden="true"
            className="mt-0.5 size-[18px] shrink-0 text-error-fg"
          />
          <div className="min-w-0">
            <p className="text-sm leading-5 font-semibold text-error-fg">
              {t(`errors.${errorKey}.title`, { provider: errorProvider })}
            </p>
            <p className="mt-0.5 text-body-sm text-foreground">
              {t(`errors.${errorKey}.description`, {
                provider: errorProvider,
              })}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {renderOAuthButton(OAUTH_PROVIDER.GOOGLE, GoogleIcon)}
        {renderOAuthButton(OAUTH_PROVIDER.GITHUB, GitHubIcon)}
      </div>

      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <span className="text-caption whitespace-nowrap text-muted-foreground">
          {t("form.divider")}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <form
        id="login-form"
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        <FieldGroup className="gap-5">
          <FormField
            control={form.control}
            name={ELoginFormKey.Email}
            label={t("form.email")}
            render={(field, fieldState) => (
              <InputGroup className="h-11">
                <InputGroupAddon>
                  <MailIcon aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  {...field}
                  id={field.name}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoFocus
                  placeholder={t("form.emailPlaceholder")}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={
                    fieldState.error ? `${field.name}-error` : undefined
                  }
                  className="h-full"
                />
              </InputGroup>
            )}
          />

          <FormField
            control={form.control}
            name={ELoginFormKey.Password}
            label={t("form.password")}
            render={(field, fieldState) => (
              <FormPasswordField
                field={field}
                fieldState={fieldState}
                placeholder={t("form.passwordPlaceholder")}
              />
            )}
          />

          <Controller
            control={form.control}
            name={ELoginFormKey.Remember}
            render={({ field }) => (
              <Field orientation="horizontal" className="gap-2.5">
                <Checkbox
                  id={field.name}
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  inputRef={field.ref}
                />
                <FieldLabel
                  htmlFor={field.name}
                  className="text-sm leading-5 font-medium"
                >
                  {t("form.remember")}
                </FieldLabel>
              </Field>
            )}
          />
        </FieldGroup>

        <Button
          type="submit"
          loading={login.isPending}
          disabled={busy}
          className="h-11 w-full text-[15px] font-semibold shadow-sm"
        >
          {login.isPending ? t("form.submitting") : t("form.submit")}
          {!login.isPending && <ArrowRightIcon aria-hidden="true" />}
        </Button>
      </form>
    </div>
  )
}

export default LoginForm
