import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { Controller, useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"
import { z } from "zod"

import { UserAvatar } from "~/components/common/user-avatar"
import { Checkbox } from "~/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import { useCollectionMutations } from "~/hooks/apis/use-taxonomy-manage-api"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { FormDialog } from "~/routes/dashboard/taxonomy/components/form-dialog"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import type {
  ICollection,
  TCollectionPayload,
} from "~/shared/models/taxonomy.model"

const NAME_MAX = 60
const DESCRIPTION_MAX = 140

interface ICollectionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  collection?: ICollection
}

export function CollectionFormDialog({
  open,
  onOpenChange,
  collection,
}: ICollectionFormDialogProps) {
  const { t } = useTranslation("taxonomy")
  const { users } = useLookups()
  const { create, update } = useCollectionMutations()

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t("validation.nameRequired"))
          .max(NAME_MAX, t("validation.nameTooLong", { max: NAME_MAX })),
        description: z
          .string()
          .trim()
          .max(
            DESCRIPTION_MAX,
            t("validation.descriptionTooLong", { max: DESCRIPTION_MAX })
          ),
        memberIds: z.array(z.string()).min(1, t("validation.membersRequired")),
      }),
    [t]
  )

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TCollectionPayload>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      memberIds: [MOCK_CURRENT_USER.id],
    },
  })

  useEffect(() => {
    if (!open) return
    reset(
      collection
        ? {
            name: collection.name,
            description: collection.description,
            memberIds: collection.memberIds,
          }
        : { name: "", description: "", memberIds: [MOCK_CURRENT_USER.id] }
    )
  }, [open, collection, reset])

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
    } catch {
      toast.error(t("saveFailed"))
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
        name="memberIds"
        render={({ field }) => (
          <fieldset
            className="flex flex-col gap-2"
            aria-describedby="collection-members-hint"
            aria-invalid={Boolean(errors.memberIds)}
          >
            <legend className="text-sm leading-5 font-medium">
              {t("collection.members")}
            </legend>
            <FieldDescription
              id="collection-members-hint"
              className="text-[13px] leading-5"
            >
              {t("collection.membersHint")}
            </FieldDescription>
            <div className="grid gap-1 sm:grid-cols-2">
              {users.map((user) => {
                const checked = field.value.includes(user.id)
                return (
                  <label
                    key={user.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-accent"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(next) =>
                        field.onChange(
                          next
                            ? [...field.value, user.id]
                            : field.value.filter((id) => id !== user.id)
                        )
                      }
                    />
                    <UserAvatar user={user} size="xs" />
                    <span className="truncate text-body-sm">{user.name}</span>
                  </label>
                )
              })}
            </div>
            <FieldError errors={[errors.memberIds]} />
          </fieldset>
        )}
      />
    </FormDialog>
  )
}
