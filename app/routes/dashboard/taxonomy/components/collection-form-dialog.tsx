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
import { useCollectionMutations } from "~/hooks/apis/use-taxonomy-manage-api"
import { FormDialog } from "~/routes/dashboard/taxonomy/components/form-dialog"
import { TaxonomyMultiSelect } from "~/routes/dashboard/taxonomy/components/taxonomy-multi-select"
import { EErrorCode } from "~/shared/enums/common.enum"
import type {
  ICategory,
  ICollection,
  TCollectionPayload,
} from "~/shared/models/taxonomy.model"

const NAME_MAX = 60
const DESCRIPTION_MAX = 140
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

interface ICollectionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit when set, create otherwise. */
  collection?: ICollection
  /** Every category: one may be in several collections. */
  categories: ICategory[]
}

const EMPTY: TCollectionPayload = {
  name: "",
  slug: "",
  description: "",
  categoryIds: [],
}

export function CollectionFormDialog({
  open,
  onOpenChange,
  collection,
  categories,
}: ICollectionFormDialogProps) {
  const { t } = useTranslation("taxonomy")
  const { create, update } = useCollectionMutations()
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
          .regex(SLUG_PATTERN, t("validation.slugInvalid")),
        description: z
          .string()
          .trim()
          .max(
            DESCRIPTION_MAX,
            t("validation.descriptionTooLong", { max: DESCRIPTION_MAX })
          ),
        // Optional: a collection may start empty
        categoryIds: z.array(z.string()),
      }),
    [t]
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
  } = useForm<TCollectionPayload>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })

  useEffect(() => {
    if (!open) return
    slugTouched.current = Boolean(collection)
    reset(
      collection
        ? {
            name: collection.name,
            slug: collection.slug,
            description: collection.description,
            categoryIds: collection.categoryIds,
          }
        : EMPTY
    )
  }, [open, collection, reset])

  // Keep the slug in sync with the name until the user edits it.
  const name = watch("name")
  useEffect(() => {
    if (!slugTouched.current) {
      setValue("slug", commonHelper.slugify(name), {
        shouldValidate: isSubmitted,
      })
    }
  }, [name, setValue, isSubmitted])

  const slugField = register("slug", {
    onChange: () => {
      slugTouched.current = true
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (collection) {
        await update.mutateAsync({ id: collection.id, payload: values })
        toast.success(t("collection.updated", { name: values.name }))
      } else {
        await create.mutateAsync(values)
        toast.success(t("collection.created", { name: values.name }))
      }
      onOpenChange(false)
    } catch (error) {
      const code = errorHelper.getCode(error)
      if (code === EErrorCode.UniqueViolation) {
        // `collections.slug` is unique
        setError("slug", { message: t("validation.collectionSlugTaken") })
      } else {
        toast.error(t("saveFailed"))
      }
    }
  })

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={collection ? t("collection.edit") : t("collection.new")}
      description={t("collection.createDescription")}
      onSubmit={onSubmit}
      submitting={create.isPending || update.isPending}
    >
      <Field className="gap-2" data-invalid={Boolean(errors.name)}>
        <FieldLabel htmlFor="collection-name">
          {t("collection.name")}
        </FieldLabel>
        <Input
          id="collection-name"
          autoComplete="off"
          placeholder={t("collection.namePlaceholder")}
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        <FieldError errors={[errors.name]} />
      </Field>
      <Field className="gap-2" data-invalid={Boolean(errors.slug)}>
        <FieldLabel htmlFor="collection-slug">
          {t("collection.slug")}
        </FieldLabel>
        <Input
          id="collection-slug"
          autoComplete="off"
          className="font-mono text-[13px]"
          aria-invalid={Boolean(errors.slug)}
          aria-describedby="collection-slug-hint"
          {...slugField}
        />
        {errors.slug ? (
          <FieldError errors={[errors.slug]} />
        ) : (
          <FieldDescription
            id="collection-slug-hint"
            className="text-[13px] leading-5"
          >
            {t("collection.slugHint")}
          </FieldDescription>
        )}
      </Field>
      <Field className="gap-2" data-invalid={Boolean(errors.description)}>
        <FieldLabel htmlFor="collection-description">
          {t("collection.descriptionLabel")}
        </FieldLabel>
        <Textarea
          id="collection-description"
          rows={2}
          placeholder={t("collection.descriptionPlaceholder")}
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
        <FieldError errors={[errors.description]} />
      </Field>
      <Controller
        control={control}
        name="categoryIds"
        render={({ field }) => (
          <Field className="gap-2">
            <FieldLabel htmlFor="collection-categories">
              {t("collection.categories")}{" "}
              <span className="font-normal text-muted-foreground">
                ({t("optional")})
              </span>
            </FieldLabel>
            <TaxonomyMultiSelect
              id="collection-categories"
              aria-describedby="collection-categories-hint"
              value={field.value}
              onChange={field.onChange}
              options={categories}
              placeholder={t("collection.categoriesPlaceholder")}
              selectedLabel={(count) =>
                t("collection.categoriesSelected", { count })
              }
              searchPlaceholder={t("collection.searchCategories")}
              noMatch={t("collection.noCategoryMatch")}
              noOptions={t("collection.noAvailableCategories")}
              removeLabel={(name) => t("collection.removeCategory", { name })}
            />
            <FieldDescription
              id="collection-categories-hint"
              className="text-[13px] leading-5"
            >
              {t("collection.categoriesHint")}
            </FieldDescription>
          </Field>
        )}
      />
    </FormDialog>
  )
}
