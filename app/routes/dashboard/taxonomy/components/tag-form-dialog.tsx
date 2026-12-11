import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { Controller, useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"
import { z } from "zod"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "~/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "~/components/ui/input-group"
import errorHelper from "~/helpers/error.helper"
import { useTagMutations } from "~/hooks/apis/use-taxonomy-manage-api"
import { ColorPicker } from "~/routes/dashboard/taxonomy/components/color-picker"
import { FormDialog } from "~/routes/dashboard/taxonomy/components/form-dialog"
import { TAXONOMY_COLORS } from "~/services/taxonomy.service"
import { EErrorCode } from "~/shared/enums/common.enum"
import type { ITaxonomyTag, TTagPayload } from "~/shared/models/taxonomy.model"

const NAME_MAX = 32
const TAG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

interface ITagFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tag?: ITaxonomyTag
  tags: ITaxonomyTag[]
}

export function TagFormDialog({
  open,
  onOpenChange,
  tag,
  tags,
}: ITagFormDialogProps) {
  const { t } = useTranslation("taxonomy")
  const { create, update } = useTagMutations()

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .toLowerCase()
          .transform((value) => value.replace(/^#+/, ""))
          .pipe(
            z
              .string()
              .min(1, t("validation.nameRequired"))
              .max(NAME_MAX, t("validation.nameTooLong", { max: NAME_MAX }))
              .regex(TAG_PATTERN, t("validation.slugInvalid"))
              .refine(
                (name) =>
                  !tags.some(
                    (item) => item.name === name && item.id !== tag?.id
                  ),
                t("validation.tagTaken")
              )
          ),
        color: z.string(),
      }),
    [t, tags, tag?.id]
  )

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<z.input<typeof schema>, unknown, TTagPayload>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", color: TAXONOMY_COLORS[0] },
  })

  useEffect(() => {
    if (!open) return
    reset(
      tag
        ? { name: tag.name, color: tag.color }
        : {
            name: "",
            color: TAXONOMY_COLORS[tags.length % TAXONOMY_COLORS.length],
          }
    )
  }, [open, tag, tags.length, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (tag) {
        await update.mutateAsync({ id: tag.id, payload: values })
        toast.success(t("tag.updated", { name: values.name }))
      } else {
        await create.mutateAsync(values)
        toast.success(t("tag.created", { name: values.name }))
      }
      onOpenChange(false)
    } catch (error) {
      // `tags.slug` is unique: another tag already has this name
      if (errorHelper.getCode(error) === EErrorCode.UniqueViolation) {
        setError("name", { message: t("validation.tagTaken") })
      } else {
        toast.error(t("saveFailed"))
      }
    }
  })

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={tag ? t("tag.edit") : t("tag.new")}
      description={t("tag.createDescription")}
      onSubmit={onSubmit}
      submitting={create.isPending || update.isPending}
    >
      <Field className="gap-2" data-invalid={Boolean(errors.name)}>
        <FieldLabel htmlFor="tag-name">{t("tag.name")}</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>#</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id="tag-name"
            autoComplete="off"
            placeholder={t("tag.namePlaceholder")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="tag-name-hint"
            {...register("name")}
          />
        </InputGroup>
        {errors.name ? (
          <FieldError errors={[errors.name]} />
        ) : (
          <FieldDescription
            id="tag-name-hint"
            className="text-[13px] leading-5"
          >
            {t("tag.nameHint")}
          </FieldDescription>
        )}
      </Field>
      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <ColorPicker
            label={t("color")}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </FormDialog>
  )
}
