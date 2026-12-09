import { zodResolver } from "@hookform/resolvers/zod"
import { LockIcon, MailIcon, UploadIcon } from "lucide-react"
import { useMemo, useRef, type ChangeEvent } from "react"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"
import { z } from "zod"

import { UserAvatar } from "~/components/common/user-avatar"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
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
} from "~/components/ui/input-group"
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import { commonHelper } from "~/helpers/common.helper"
import { useSettingsMutations } from "~/hooks/apis/use-settings-api"
import { SettingsSection } from "~/routes/dashboard/settings/components/settings-section"
import type {
  IProfileSettings,
  TProfilePayload,
} from "~/shared/models/settings.model"

const NAME_MAX = 60
const JOB_TITLE_MAX = 80
const BIO_MAX = 280
const PHOTO_MAX_BYTES = 2 * 1024 * 1024
const PHOTO_TYPES = ["image/png", "image/jpeg"]

interface IProfileSectionProps {
  value: IProfileSettings
}

const toPayload = (profile: IProfileSettings): TProfilePayload => ({
  name: profile.name,
  jobTitle: profile.jobTitle,
  bio: profile.bio,
  avatarUrl: profile.avatarUrl ?? "",
})

export function ProfileSection({ value }: IProfileSectionProps) {
  const { t } = useTranslation("settings")
  const { updateProfile } = useSettingsMutations()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t("profile.nameRequired"))
          .max(NAME_MAX, t("profile.tooLong", { max: NAME_MAX })),
        jobTitle: z
          .string()
          .trim()
          .max(JOB_TITLE_MAX, t("profile.tooLong", { max: JOB_TITLE_MAX })),
        bio: z
          .string()
          .trim()
          .max(BIO_MAX, t("profile.tooLong", { max: BIO_MAX })),
        avatarUrl: z.string().optional(),
      }),
    [t]
  )

  const defaults = useMemo(() => toPayload(value), [value])
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TProfilePayload>({
    resolver: zodResolver(schema),
    values: defaults,
  })
  const avatarUrl = watch("avatarUrl")
  const name = watch("name")

  const onPickPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (!PHOTO_TYPES.includes(file.type) || file.size > PHOTO_MAX_BYTES) {
      toast.error(t("profile.photoInvalid"))
      return
    }
    const reader = new FileReader()
    reader.onload = () =>
      setValue("avatarUrl", String(reader.result), { shouldDirty: true })
    reader.readAsDataURL(file)
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync(values)
      toast.success(t("saved", { section: t("nav.profile") }))
    } catch {
      toast.error(t("saveFailed"))
    }
  })

  const roleKey = commonHelper.toEnumKey(value.role)

  return (
    <SettingsSection
      id="profile"
      title={t("profile.title")}
      description={t("profile.description")}
      onSubmit={onSubmit}
      onCancel={() => reset(defaults)}
      saving={updateProfile.isPending}
    >
      <div className="flex items-center gap-4">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="size-16 shrink-0 rounded-full object-cover"
          />
        ) : (
          <UserAvatar
            user={{
              name,
              initials: value.initials,
              avatarColor: value.avatarColor,
            }}
            size="xl"
            className="text-2xl"
          />
        )}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={PHOTO_TYPES.join(",")}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={onPickPhoto}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-describedby="photo-hint"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon aria-hidden="true" />
              {t("profile.uploadPhoto")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!avatarUrl}
              onClick={() => setValue("avatarUrl", "", { shouldDirty: true })}
            >
              {t("profile.removePhoto")}
            </Button>
          </div>
          <span id="photo-hint" className="text-caption text-muted-foreground">
            {t("profile.photoHint")}
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field className="gap-2" data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="profile-name">
            {t("profile.fullName")}
          </FieldLabel>
          <Input
            id="profile-name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field className="gap-2">
          <FieldLabel htmlFor="profile-email">{t("profile.email")}</FieldLabel>
          <InputGroup data-disabled="true" className="bg-muted opacity-60">
            <InputGroupAddon>
              <MailIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              id="profile-email"
              type="email"
              value={value.email}
              readOnly
              disabled
              aria-describedby="profile-email-hint"
              className="cursor-not-allowed"
            />
          </InputGroup>
          <FieldDescription
            id="profile-email-hint"
            className="text-[13px] leading-5"
          >
            {t("profile.emailHint")}
          </FieldDescription>
        </Field>
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-sm leading-5 font-medium">
            {t("profile.role")}
          </span>
          <div className="flex h-9 items-center gap-2">
            <Badge color="primary">
              <LockIcon aria-hidden="true" />
              {t(`enums.userRole.${roleKey}`)}
            </Badge>
            <span className="text-body-sm text-muted-foreground">
              {t(`profile.roleHint.${roleKey}`)}
            </span>
          </div>
        </div>
        <Field className="gap-2" data-invalid={Boolean(errors.jobTitle)}>
          <FieldLabel htmlFor="profile-job-title">
            {t("profile.jobTitle")}
          </FieldLabel>
          <Input
            id="profile-job-title"
            autoComplete="organization-title"
            aria-invalid={Boolean(errors.jobTitle)}
            {...register("jobTitle")}
          />
          <FieldError errors={[errors.jobTitle]} />
        </Field>
      </div>
      <Field className="gap-2" data-invalid={Boolean(errors.bio)}>
        <FieldLabel htmlFor="profile-bio">{t("profile.bio")}</FieldLabel>
        <Textarea
          id="profile-bio"
          rows={3}
          placeholder={t("profile.bioPlaceholder")}
          aria-invalid={Boolean(errors.bio)}
          {...register("bio")}
        />
        <FieldError errors={[errors.bio]} />
      </Field>
    </SettingsSection>
  )
}
