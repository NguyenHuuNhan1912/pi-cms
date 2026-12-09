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
import { commonHelper } from "~/helpers/common.helper"
import { useTipCategories, useTipMutations } from "~/hooks/apis/use-tip-api"
import { EResourceStatus } from "~/shared/enums/common.enum"
import type { ITip } from "~/shared/models/tip.model"

const STATUSES = [
  EResourceStatus.Draft,
  EResourceStatus.InReview,
  EResourceStatus.Published,
  EResourceStatus.Archived,
] as const

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "form.errors.titleRequired")
    .max(90, "form.errors.titleMax"),
  summary: z
    .string()
    .trim()
    .min(1, "form.errors.summaryRequired")
    .max(120, "form.errors.summaryMax"),
  lead: z.string().trim().min(1, "form.errors.leadRequired"),
  categoryId: z.string().min(1, "form.errors.categoryRequired"),
  readingMinutes: z
    .number({ error: "form.errors.readingMinutes" })
    .int("form.errors.readingMinutes")
    .min(1, "form.errors.readingMinutes")
    .max(60, "form.errors.readingMinutes"),
  status: z.enum(EResourceStatus),
  tags: z.string(),
})

type TFormValues = z.infer<typeof schema>

const EMPTY: TFormValues = {
  title: "",
  summary: "",
  lead: "",
  categoryId: "",
  readingMinutes: 3,
  status: EResourceStatus.Draft,
  tags: "",
}

interface ITipFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit mode when set. */
  tip?: ITip | null
  onSaved?: (tip: ITip) => void
}

/** Write / edit the article meta. The block editor is out of scope for now. */
export function TipFormDialog({
  open,
  onOpenChange,
  tip,
  onSaved,
}: ITipFormDialogProps) {
  const { t } = useTranslation("tips")
  const { categories } = useTipCategories()
  const { create, update } = useTipMutations()
  const form = useForm<TFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })
  const { errors } = form.formState

  useEffect(() => {
    if (!open) return
    form.reset(
      tip
        ? {
            title: tip.title,
            summary: tip.summary,
            lead: tip.lead,
            categoryId: tip.categoryId,
            readingMinutes: tip.readingMinutes,
            status: tip.status,
            tags: tip.tags.join(", "),
          }
        : EMPTY
    )
  }, [open, tip, form])

  const onSubmit = form.handleSubmit(async ({ tags, ...values }) => {
    const payload = {
      ...values,
      tags: tags
        .split(/[\s,]+/)
        .map((tag) => tag.replace(/^#/, "").trim().toLowerCase())
        .filter(Boolean),
    }
    const response = tip
      ? await update.mutateAsync({ id: tip.id, payload })
      : await create.mutateAsync(payload)
    toast.success(t(tip ? "messages.updated" : "messages.created"))
    onSaved?.(response.data)
    onOpenChange(false)
  })

  const errorText = (message?: string) =>
    message ? [{ message: t(message) }] : undefined

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-h3">
            {t(tip ? "form.editTitle" : "form.createTitle")}
          </DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <form
          id="tip-form"
          onSubmit={onSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <Field data-invalid={Boolean(errors.title)}>
            <FieldLabel htmlFor="tip-title">{t("form.title")}</FieldLabel>
            <Input
              id="tip-title"
              placeholder={t("form.titlePlaceholder")}
              aria-invalid={Boolean(errors.title)}
              {...form.register("title")}
            />
            <FieldError errors={errorText(errors.title?.message)} />
          </Field>
          <Field data-invalid={Boolean(errors.summary)}>
            <FieldLabel htmlFor="tip-summary">{t("form.summary")}</FieldLabel>
            <Input
              id="tip-summary"
              placeholder={t("form.summaryPlaceholder")}
              aria-invalid={Boolean(errors.summary)}
              {...form.register("summary")}
            />
            <FieldError errors={errorText(errors.summary?.message)} />
          </Field>
          <Field data-invalid={Boolean(errors.lead)}>
            <FieldLabel htmlFor="tip-lead">{t("form.lead")}</FieldLabel>
            <Textarea
              id="tip-lead"
              rows={3}
              placeholder={t("form.leadPlaceholder")}
              aria-invalid={Boolean(errors.lead)}
              {...form.register("lead")}
            />
            <FieldError errors={errorText(errors.lead?.message)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field data-invalid={Boolean(errors.categoryId)}>
              <FieldLabel htmlFor="tip-category">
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
                      id="tip-category"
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
            <Field data-invalid={Boolean(errors.readingMinutes)}>
              <FieldLabel htmlFor="tip-minutes">
                {t("form.readingMinutes")}
              </FieldLabel>
              <Input
                id="tip-minutes"
                type="number"
                min={1}
                max={60}
                inputMode="numeric"
                aria-invalid={Boolean(errors.readingMinutes)}
                {...form.register("readingMinutes", { valueAsNumber: true })}
              />
              <FieldError errors={errorText(errors.readingMinutes?.message)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="tip-status">{t("form.status")}</FieldLabel>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) =>
                      field.onChange(value as EResourceStatus)
                    }
                    items={STATUSES.map((value) => ({
                      value,
                      label: t(
                        `enums.resourceStatus.${commonHelper.toEnumKey(value)}`
                      ),
                    }))}
                  >
                    <SelectTrigger id="tip-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((value) => (
                        <SelectItem key={value} value={value}>
                          {t(
                            `enums.resourceStatus.${commonHelper.toEnumKey(value)}`
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="tip-tags">{t("form.tags")}</FieldLabel>
            <Input
              id="tip-tags"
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
            form="tip-form"
            loading={form.formState.isSubmitting}
          >
            {t(tip ? "actions.saveChanges" : "form.submitCreate")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
