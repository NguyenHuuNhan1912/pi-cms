import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"
import { z } from "zod"

import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Textarea } from "~/components/ui/textarea"
import { useComponentMutations } from "~/hooks/apis/use-component-api"
import { EFramework } from "~/shared/enums/common.enum"
import type { IBaseComponent } from "~/shared/models/component.model"

import { FRAMEWORK_META, FRAMEWORKS } from "./framework-badge"

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "form.errors.nameRequired")
    .max(60, "form.errors.nameMax"),
  framework: z.enum(EFramework),
  filePath: z
    .string()
    .trim()
    .min(1, "form.errors.filePathRequired")
    .regex(/^[\w./-]+\.\w+$/, "form.errors.filePathFormat"),
  description: z
    .string()
    .trim()
    .min(1, "form.errors.descriptionRequired")
    .max(160, "form.errors.descriptionMax"),
  code: z.string().trim().min(1, "form.errors.codeRequired"),
})

type TFormValues = z.infer<typeof schema>

const EMPTY: TFormValues = {
  name: "",
  framework: EFramework.React,
  filePath: "",
  description: "",
  code: "",
}

interface IComponentFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit mode when set. */
  component?: IBaseComponent | null
  onSaved?: (component: IBaseComponent) => void
}

export function ComponentFormDialog({
  open,
  onOpenChange,
  component,
  onSaved,
}: IComponentFormDialogProps) {
  const { t } = useTranslation("components")
  const { create, update } = useComponentMutations()
  const isEdit = Boolean(component)

  const form = useForm<TFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })

  useEffect(() => {
    if (!open) return
    form.reset(
      component
        ? {
            name: component.name,
            framework: component.framework,
            filePath: component.filePath,
            description: component.description,
            code: component.code,
          }
        : EMPTY
    )
  }, [open, component, form])

  const onSubmit = form.handleSubmit(async (values) => {
    const response = component
      ? await update.mutateAsync({ id: component.id, payload: values })
      : await create.mutateAsync(values)
    toast.success(
      t(component ? "messages.updated" : "messages.created", {
        name: response.data.name,
      })
    )
    onSaved?.(response.data)
    onOpenChange(false)
  })

  const errorText = (message?: string) =>
    message ? [{ message: t(message) }] : undefined

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-h3">
            {t(isEdit ? "form.editTitle" : "form.createTitle")}
          </DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <form
          id="component-form"
          onSubmit={onSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.name)}>
              <FieldLabel htmlFor="component-name">{t("form.name")}</FieldLabel>
              <Input
                id="component-name"
                placeholder={t("form.namePlaceholder")}
                aria-invalid={Boolean(form.formState.errors.name)}
                {...form.register("name")}
              />
              <FieldError
                errors={errorText(form.formState.errors.name?.message)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="component-framework">
                {t("form.framework")}
              </FieldLabel>
              <Controller
                control={form.control}
                name="framework"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) =>
                      field.onChange(value as EFramework)
                    }
                    items={FRAMEWORKS.map((value) => ({
                      value,
                      label: FRAMEWORK_META[value].label,
                    }))}
                  >
                    <SelectTrigger id="component-framework" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FRAMEWORKS.map((value) => (
                        <SelectItem key={value} value={value}>
                          {FRAMEWORK_META[value].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>
          <Field data-invalid={Boolean(form.formState.errors.filePath)}>
            <FieldLabel htmlFor="component-path">
              {t("form.filePath")}
            </FieldLabel>
            <Input
              id="component-path"
              placeholder="components/ui/button.tsx"
              className="font-mono text-[13px]"
              aria-invalid={Boolean(form.formState.errors.filePath)}
              {...form.register("filePath")}
            />
            <FieldError
              errors={errorText(form.formState.errors.filePath?.message)}
            />
          </Field>
          <Field data-invalid={Boolean(form.formState.errors.description)}>
            <FieldLabel htmlFor="component-description">
              {t("form.summary")}
            </FieldLabel>
            <Input
              id="component-description"
              placeholder={t("form.summaryPlaceholder")}
              aria-invalid={Boolean(form.formState.errors.description)}
              {...form.register("description")}
            />
            <FieldError
              errors={errorText(form.formState.errors.description?.message)}
            />
          </Field>
          <Field data-invalid={Boolean(form.formState.errors.code)}>
            <FieldLabel htmlFor="component-code">{t("form.code")}</FieldLabel>
            <Textarea
              id="component-code"
              rows={6}
              spellCheck={false}
              placeholder={t("form.codePlaceholder")}
              className="max-h-64 min-h-32 font-mono text-[13px]"
              aria-invalid={Boolean(form.formState.errors.code)}
              {...form.register("code")}
            />
            <FieldError
              errors={errorText(form.formState.errors.code?.message)}
            />
          </Field>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("actions.cancel")}
          </Button>
          <Button
            type="submit"
            form="component-form"
            loading={form.formState.isSubmitting}
          >
            {t(isEdit ? "actions.saveChanges" : "form.submitCreate")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
