import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo, useRef } from "react"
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
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import { commonHelper } from "~/helpers/common.helper"
import errorHelper from "~/helpers/error.helper"
import { useCategoryMutations } from "~/hooks/apis/use-taxonomy-manage-api"
import { ColorPicker } from "~/routes/dashboard/taxonomy/components/color-picker"
import { FormDialog } from "~/routes/dashboard/taxonomy/components/form-dialog"
import { TaxonomyMultiSelect } from "~/routes/dashboard/taxonomy/components/taxonomy-multi-select"
import { TAXONOMY_COLORS } from "~/services/taxonomy.service"
import { EErrorCode } from "~/shared/enums/common.enum"
import type {
  ICategory,
  ICollection,
  TCategoryPayload,
} from "~/shared/models/taxonomy.model"

const NAME_MAX = 40
const DESCRIPTION_MAX = 120
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

interface ICategoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit when set, create otherwise. */
  category?: ICategory
  categories: ICategory[]
  /** Collections to pick from (optional, several allowed). */
  collections: ICollection[]
  /** Preselected collection for a new category (e.g. "Add" on its card). */
  defaultCollectionId?: string
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  categories,
  collections,
  defaultCollectionId,
}: ICategoryFormDialogProps) {
  const { t } = useTranslation("taxonomy")
  const { create, update } = useCategoryMutations()
  const slugTouched = useRef(false)

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t("validation.nameRequired"))
          .max(NAME_MAX, t("validation.nameTooLong", { max: NAME_MAX })),
        slug: z
          .string()
          .trim()
          .min(1, t("validation.slugRequired"))
          .regex(SLUG_PATTERN, t("validation.slugInvalid"))
          .refine(
            (slug) =>
              !categories.some(
                (item) => item.slug === slug && item.id !== category?.id
              ),
            t("validation.slugTaken")
          ),
        description: z
          .string()
          .trim()
          .max(
            DESCRIPTION_MAX,
            t("validation.descriptionTooLong", { max: DESCRIPTION_MAX })
          ),
        color: z.string(),
        // Optional: a category may sit in several collections or none
        collectionIds: z.array(z.string()),
      }),
    [t, categories, category?.id]
  )

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitted },
  } = useForm<TCategoryPayload>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      color: TAXONOMY_COLORS[0],
      collectionIds: [],
    },
  })

  useEffect(() => {
    if (!open) return
    slugTouched.current = Boolean(category)
    reset(
      category
        ? {
            name: category.name,
            slug: category.slug,
            description: category.description,
            color: category.color,
            collectionIds: category.collectionIds,
          }
        : {
            name: "",
            slug: "",
            description: "",
            color: TAXONOMY_COLORS[categories.length % TAXONOMY_COLORS.length],
            collectionIds: defaultCollectionId ? [defaultCollectionId] : [],
          }
    )
  }, [open, category, categories.length, defaultCollectionId, reset])

  // Keep the slug in sync with the name until the user edits it.
  const name = watch("name")
  useEffect(() => {
    if (!slugTouched.current) {
      setValue("slug", commonHelper.slugify(name), {
        shouldValidate: isSubmitted,
      })
    }
  }, [name, setValue, isSubmitted])

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (category) {
        await update.mutateAsync({ id: category.id, payload: values })
        toast.success(t("category.updated", { name: values.name }))
      } else {
        await create.mutateAsync(values)
        toast.success(t("category.created", { name: values.name }))
      }
      onOpenChange(false)
    } catch (error) {
      if (errorHelper.getCode(error) === EErrorCode.UniqueViolation) {
        setError("slug", { message: t("validation.slugTaken") })
      } else {
        toast.error(t("saveFailed"))
      }
    }
  })

  const slugField = register("slug", {
    onChange: () => {
      slugTouched.current = true
    },
  })

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={category ? t("category.edit") : t("category.new")}
      description={t("category.createDescription")}
      onSubmit={onSubmit}
      submitting={create.isPending || update.isPending}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field className="gap-2" data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="category-name">{t("category.name")}</FieldLabel>
          <Input
            id="category-name"
            autoComplete="off"
            placeholder={t("category.namePlaceholder")}
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field className="gap-2" data-invalid={Boolean(errors.slug)}>
          <FieldLabel htmlFor="category-slug">{t("category.slug")}</FieldLabel>
          <Input
            id="category-slug"
            autoComplete="off"
            className="font-mono text-[13px]"
            aria-invalid={Boolean(errors.slug)}
            aria-describedby="category-slug-hint"
            {...slugField}
          />
          {errors.slug ? (
            <FieldError errors={[errors.slug]} />
          ) : (
            <FieldDescription
              id="category-slug-hint"
              className="text-[13px] leading-5"
            >
              {t("category.slugHint")}
            </FieldDescription>
          )}
        </Field>
      </div>
      <Controller
        control={control}
        name="collectionIds"
        render={({ field }) => (
          <Field className="gap-2">
            <FieldLabel htmlFor="category-collections">
              {t("category.collectionColumn")}{" "}
              <span className="font-normal text-muted-foreground">
                ({t("optional")})
              </span>
            </FieldLabel>
            <TaxonomyMultiSelect
              id="category-collections"
              value={field.value}
              onChange={field.onChange}
              options={collections}
              placeholder={t("category.collectionPlaceholder")}
              selectedLabel={(count) =>
                t("category.collectionsSelected", { count })
              }
              searchPlaceholder={t("category.searchCollections")}
              noMatch={t("category.noCollectionMatch")}
              noOptions={t("category.noCollections")}
              removeLabel={(name) =>
                t("category.removeFromCollection", { name })
              }
            />
          </Field>
        )}
      />
      <Field className="gap-2" data-invalid={Boolean(errors.description)}>
        <FieldLabel htmlFor="category-description">
          {t("category.descriptionLabel")}
        </FieldLabel>
        <Textarea
          id="category-description"
          rows={2}
          placeholder={t("category.descriptionPlaceholder")}
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
        <FieldError errors={[errors.description]} />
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
