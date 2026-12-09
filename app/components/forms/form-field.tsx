import type { ReactNode } from "react"
import {
  type Control,
  Controller,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"
import { useTranslation } from "react-i18next"

import { Field, FieldError, FieldLabel } from "~/components/ui/field"
import { cn } from "~/lib/utils"

interface IFormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>
  name: TName
  label?: ReactNode
  isRequired?: boolean
  /** Right side of the label row, e.g. a "Forgot password?" link. */
  labelAside?: ReactNode
  className?: string
  render: (
    field: ControllerRenderProps<TFieldValues, TName>,
    fieldState: ControllerFieldState
  ) => ReactNode
}

/**
 * react-hook-form `Controller` + label + error in one.
 * Zod messages are i18n keys (`auth:validation.emailRequired`) and are
 * translated here.
 */
const FormField = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  isRequired = false,
  labelAside,
  className,
  render,
}: IFormFieldProps<TFieldValues, TName>) => {
  const { t } = useTranslation()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field
          data-invalid={fieldState.invalid}
          className={cn("gap-2", className)}
        >
          {(label || labelAside) && (
            <div className="flex items-center justify-between gap-2">
              {label && (
                <FieldLabel
                  htmlFor={field.name}
                  className="gap-0.5 text-sm leading-5 font-medium text-foreground"
                >
                  {label}
                  {isRequired && (
                    <span aria-hidden="true" className="text-error-solid">
                      *
                    </span>
                  )}
                </FieldLabel>
              )}
              {labelAside}
            </div>
          )}
          {render(field, fieldState)}
          {fieldState.error?.message && (
            <FieldError
              id={`${field.name}-error`}
              className="text-body-sm font-medium text-destructive-text"
            >
              {t(fieldState.error.message, {
                defaultValue: fieldState.error.message,
              })}
            </FieldError>
          )}
        </Field>
      )}
    />
  )
}

export default FormField
