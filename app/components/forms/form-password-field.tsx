import { useState } from "react"
import { EyeIcon, EyeOffIcon, LockKeyholeIcon } from "lucide-react"
import type {
  ControllerFieldState,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from "react-hook-form"
import { useTranslation } from "react-i18next"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "~/components/ui/input-group"
import { cn } from "~/lib/utils"

interface IFormPasswordFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: ControllerFieldState
  placeholder?: string
  disabled?: boolean
  /** `current-password` on login, `new-password` on sign-up / reset. */
  autoComplete?: "current-password" | "new-password"
  className?: string
}

/** Password input with a lock icon and a show / hide toggle. */
const FormPasswordField = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  field,
  fieldState,
  placeholder,
  disabled,
  autoComplete = "current-password",
  className,
}: IFormPasswordFieldProps<TFieldValues, TName>) => {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup
      data-disabled={disabled || undefined}
      className={cn("h-11", className)}
    >
      <InputGroupAddon>
        <LockKeyholeIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        {...field}
        id={field.name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        aria-invalid={fieldState.invalid}
        aria-describedby={fieldState.error ? `${field.name}-error` : undefined}
        className="h-full"
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-sm"
          aria-label={t(visible ? "password.hide" : "password.show")}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((value) => !value)}
          className="text-muted-foreground"
        >
          {visible ? (
            <EyeOffIcon aria-hidden="true" className="size-[18px]" />
          ) : (
            <EyeIcon aria-hidden="true" className="size-[18px]" />
          )}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export default FormPasswordField
