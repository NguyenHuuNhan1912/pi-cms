import { z } from "zod"

import { ELoginFormKey } from "~/shared/enums/form.enum"

/**
 * Login form. Messages are i18n keys (`auth:validation.*`), translated by
 * `FormField` where they are rendered.
 */
export const loginSchema = z.object({
  [ELoginFormKey.Email]: z
    .string()
    .trim()
    .min(1, "auth:validation.emailRequired")
    .pipe(z.email("auth:validation.emailInvalid")),
  [ELoginFormKey.Password]: z
    .string()
    .min(1, "auth:validation.passwordRequired"),
  [ELoginFormKey.Remember]: z.boolean(),
})

export type TLoginFormValues = z.infer<typeof loginSchema>

export const LOGIN_DEFAULT_VALUES: TLoginFormValues = {
  [ELoginFormKey.Email]: "",
  [ELoginFormKey.Password]: "",
  [ELoginFormKey.Remember]: true,
}
