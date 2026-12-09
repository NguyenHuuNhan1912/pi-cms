import { cn } from "~/lib/utils"
import { CircleAlertIcon } from "lucide-react"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"

interface IFormFieldProps {
  /** Id of the control; omit for groups (then the label is a span). */
  htmlFor?: string
  label: ReactNode
  required?: boolean
  optional?: boolean
  /** Right side of the label row, e.g. a `93 / 160` counter. */
  aside?: ReactNode
  hint?: ReactNode
  /** i18n key (snippets namespace) or text. */
  error?: string
  /** Shown instead of the hint when valid, e.g. "Slug is available". */
  success?: ReactNode
  hintId?: string
  className?: string
  children: ReactNode
}

/** Label 14/20 medium · control · hint 13/20 muted or error 13/20 red. */
export function FormField({
  htmlFor,
  label,
  required,
  optional,
  aside,
  hint,
  error,
  success,
  hintId,
  className,
  children,
}: IFormFieldProps) {
  const { t } = useTranslation("snippets")
  const Label = htmlFor ? "label" : "span"

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label
          {...(htmlFor ? { htmlFor } : {})}
          className="text-sm leading-5 font-medium text-foreground"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ms-0.5 text-error-solid">
              *
            </span>
          )}
          {optional && (
            <span className="font-normal text-muted-foreground">
              {" "}
              {t("form.optional")}
            </span>
          )}
        </Label>
        {aside}
      </div>
      {children}
      {error ? (
        <p
          id={hintId}
          role="alert"
          className="flex items-start gap-1.5 text-body-sm font-medium text-destructive-text"
        >
          <CircleAlertIcon
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{error.startsWith("validation.") ? t(error) : error}</span>
        </p>
      ) : success ? (
        <p
          id={hintId}
          className="flex items-start gap-1.5 text-body-sm font-medium text-success-fg"
        >
          {success}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-body-sm text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
