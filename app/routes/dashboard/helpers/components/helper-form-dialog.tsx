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
import {
  useHelperCategories,
  useHelperMutations,
} from "~/hooks/apis/use-helper-api"
import { CODE_LANGUAGE_META } from "~/shared/constants/common.constant"
import { HELPER_LANGUAGES } from "~/shared/constants/mock-helper.constant"
import { ECodeLanguage } from "~/shared/enums/common.enum"
import type { IHelper } from "~/shared/models/helper.model"

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "form.errors.nameRequired")
    .regex(/^[A-Za-z_$][\w$]*$/, "form.errors.nameFormat"),
  language: z.enum(ECodeLanguage),
  categoryId: z.string().min(1, "form.errors.categoryRequired"),
  description: z
    .string()
    .trim()
    .min(1, "form.errors.descriptionRequired")
    .max(160, "form.errors.descriptionMax"),
  signature: z.string().trim().min(1, "form.errors.signatureRequired"),
  fileName: z.string().trim().min(1, "form.errors.fileNameRequired"),
  code: z.string().trim().min(1, "form.errors.codeRequired"),
  tags: z.string(),
})

type TFormValues = z.infer<typeof schema>

export type THelperDraft = Partial<TFormValues>

const EMPTY: TFormValues = {
  name: "",
  language: ECodeLanguage.TypeScript,
  categoryId: "",
  description: "",
  signature: "",
  fileName: "",
  code: "",
  tags: "",
}

interface IHelperFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Prefill, e.g. from an imported file. */
  draft?: THelperDraft | null
  onCreated?: (helper: IHelper) => void
}

export function HelperFormDialog({
  open,
  onOpenChange,
  draft,
  onCreated,
}: IHelperFormDialogProps) {
  const { t } = useTranslation("helpers")
  const { categories } = useHelperCategories()
  const { create } = useHelperMutations()
  const form = useForm<TFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })
  const { errors } = form.formState

  useEffect(() => {
    if (open) form.reset({ ...EMPTY, ...draft })
  }, [open, draft, form])

  const onSubmit = form.handleSubmit(async ({ tags, ...values }) => {
    const response = await create.mutateAsync({
      ...values,
      tags: tags
        .split(/[\s,]+/)
        .map((tag) => tag.replace(/^#/, "").trim().toLowerCase())
        .filter(Boolean),
    })
    toast.success(t("messages.created", { name: response.data.name }))
    onCreated?.(response.data)
    onOpenChange(false)
  })

  const errorText = (message?: string) =>
    message ? [{ message: t(message) }] : undefined

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-h3">{t("form.title")}</DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <form
          id="helper-form"
          onSubmit={onSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="helper-name">{t("form.name")}</FieldLabel>
              <Input
                id="helper-name"
                placeholder="formatCurrency"
                className="font-mono text-[13px]"
                aria-invalid={Boolean(errors.name)}
                {...form.register("name")}
              />
              <FieldError errors={errorText(errors.name?.message)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="helper-language">
                {t("form.language")}
              </FieldLabel>
              <Controller
                control={form.control}
                name="language"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) =>
                      field.onChange(value as ECodeLanguage)
                    }
                    items={HELPER_LANGUAGES.map((value) => ({
                      value,
                      label: CODE_LANGUAGE_META[value].label,
                    }))}
                  >
                    <SelectTrigger id="helper-language" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HELPER_LANGUAGES.map((value) => (
                        <SelectItem key={value} value={value}>
                          {CODE_LANGUAGE_META[value].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field data-invalid={Boolean(errors.categoryId)}>
              <FieldLabel htmlFor="helper-category">
                {t("form.category")}
              </FieldLabel>
              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <Select
                    value={field.value || null}
                    onValueChange={(value) => field.onChange(value ?? "")}
                    items={categories.map((category) => ({
                      value: category.id,
                      label: category.name,
                    }))}
                  >
                    <SelectTrigger
                      id="helper-category"
                      className="w-full"
                      aria-invalid={Boolean(errors.categoryId)}
                    >
                      <SelectValue
                        placeholder={t("form.categoryPlaceholder")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-[2px]"
                            style={{ background: category.color }}
                          />
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError errors={errorText(errors.categoryId?.message)} />
            </Field>
          </div>
          <Field data-invalid={Boolean(errors.description)}>
            <FieldLabel htmlFor="helper-description">
              {t("form.summary")}
            </FieldLabel>
            <Input
              id="helper-description"
              placeholder={t("form.summaryPlaceholder")}
              aria-invalid={Boolean(errors.description)}
              {...form.register("description")}
            />
            <FieldError errors={errorText(errors.description?.message)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.signature)}>
              <FieldLabel htmlFor="helper-signature">
                {t("form.signature")}
              </FieldLabel>
              <Input
                id="helper-signature"
                placeholder="(value: number) => string"
                className="font-mono text-[13px]"
                aria-invalid={Boolean(errors.signature)}
                {...form.register("signature")}
              />
              <FieldError errors={errorText(errors.signature?.message)} />
            </Field>
            <Field data-invalid={Boolean(errors.fileName)}>
              <FieldLabel htmlFor="helper-file">
                {t("form.fileName")}
              </FieldLabel>
              <Input
                id="helper-file"
                placeholder="utils/formatCurrency.ts"
                className="font-mono text-[13px]"
                aria-invalid={Boolean(errors.fileName)}
                {...form.register("fileName")}
              />
              <FieldError errors={errorText(errors.fileName?.message)} />
            </Field>
          </div>
          <Field data-invalid={Boolean(errors.code)}>
            <FieldLabel htmlFor="helper-code">{t("form.code")}</FieldLabel>
            <Textarea
              id="helper-code"
              rows={6}
              spellCheck={false}
              placeholder={t("form.codePlaceholder")}
              className="max-h-64 min-h-32 font-mono text-[13px]"
              aria-invalid={Boolean(errors.code)}
              {...form.register("code")}
            />
            <FieldError errors={errorText(errors.code?.message)} />
          </Field>
          <Field>
            <FieldLabel htmlFor="helper-tags">{t("form.tags")}</FieldLabel>
            <Input
              id="helper-tags"
              placeholder={t("form.tagsPlaceholder")}
              {...form.register("tags")}
            />
          </Field>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("actions.cancel")}
          </Button>
          <Button
            type="submit"
            form="helper-form"
            loading={form.formState.isSubmitting}
          >
            {t("form.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
