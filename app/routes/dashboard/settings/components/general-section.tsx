import { zodResolver } from "@hookform/resolvers/zod"
import { CodeXmlIcon, UsersIcon } from "lucide-react"
import { useMemo } from "react"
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
} from "~/components/ui/input-group"
import { Input } from "~/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { commonHelper } from "~/helpers/common.helper"
import { useSettingsMutations } from "~/hooks/apis/use-settings-api"
import { SettingsSection } from "~/routes/dashboard/settings/components/settings-section"
import {
  CODE_LANGUAGE_META,
  VISIBILITY_OPTIONS,
} from "~/shared/constants/common.constant"
import { ECodeLanguage, EVisibility } from "~/shared/enums/common.enum"
import type { IGeneralSettings } from "~/shared/models/settings.model"

const NAME_MAX = 60
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

interface IGeneralSectionProps {
  value: IGeneralSettings
}

export function GeneralSection({ value }: IGeneralSectionProps) {
  const { t } = useTranslation("settings")
  const { t: tTaxonomy } = useTranslation("taxonomy")
  const { updateGeneral } = useSettingsMutations()

  const schema = useMemo(
    () =>
      z.object({
        workspaceName: z
          .string()
          .trim()
          .min(1, tTaxonomy("validation.nameRequired"))
          .max(
            NAME_MAX,
            tTaxonomy("validation.nameTooLong", { max: NAME_MAX })
          ),
        workspaceSlug: z
          .string()
          .trim()
          .min(1, tTaxonomy("validation.slugRequired"))
          .regex(SLUG_PATTERN, tTaxonomy("validation.slugInvalid")),
        defaultLanguage: z.enum(ECodeLanguage),
        defaultVisibility: z.enum(EVisibility),
      }),
    [tTaxonomy]
  )

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IGeneralSettings>({
    resolver: zodResolver(schema),
    values: value,
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateGeneral.mutateAsync(values)
      toast.success(t("saved", { section: t("nav.general") }))
    } catch {
      toast.error(t("saveFailed"))
    }
  })

  const languageLabel = (language: ECodeLanguage) =>
    CODE_LANGUAGE_META[language]?.label
  const visibilityLabel = (visibility: EVisibility) =>
    t(`enums.visibility.${commonHelper.toEnumKey(visibility)}`)

  return (
    <SettingsSection
      id="general"
      title={t("general.title")}
      description={t("general.description")}
      onSubmit={onSubmit}
      onCancel={() => reset(value)}
      saving={updateGeneral.isPending}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field className="gap-2" data-invalid={Boolean(errors.workspaceName)}>
          <FieldLabel htmlFor="workspace-name">
            {t("general.workspaceName")}
          </FieldLabel>
          <Input
            id="workspace-name"
            autoComplete="organization"
            aria-invalid={Boolean(errors.workspaceName)}
            {...register("workspaceName")}
          />
          <FieldError errors={[errors.workspaceName]} />
        </Field>
        <Field className="gap-2" data-invalid={Boolean(errors.workspaceSlug)}>
          <FieldLabel htmlFor="workspace-url">
            {t("general.workspaceUrl")}
          </FieldLabel>
          <InputGroup className="overflow-hidden">
            <InputGroupAddon className="self-stretch border-e border-input bg-muted px-2.5 py-0 text-[13px] font-normal">
              pi-cms.dev/
            </InputGroupAddon>
            <InputGroupInput
              id="workspace-url"
              autoComplete="off"
              className="ps-3 font-mono text-[13px]"
              aria-invalid={Boolean(errors.workspaceSlug)}
              {...register("workspaceSlug")}
            />
          </InputGroup>
          <FieldError errors={[errors.workspaceSlug]} />
        </Field>
        <Field className="gap-2">
          <FieldLabel htmlFor="default-language">
            {t("general.defaultLanguage")}
          </FieldLabel>
          <Controller
            control={control}
            name="defaultLanguage"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(next) => next && field.onChange(next)}
              >
                <SelectTrigger
                  id="default-language"
                  className="w-full"
                  aria-describedby="default-language-hint"
                >
                  <CodeXmlIcon
                    className="text-muted-foreground"
                    aria-hidden="true"
                  />
                  <SelectValue>
                    {(selected: ECodeLanguage) => languageLabel(selected)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.values(ECodeLanguage).map((language) => (
                    <SelectItem key={language} value={language}>
                      {languageLabel(language)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldDescription
            id="default-language-hint"
            className="text-[13px] leading-5"
          >
            {t("general.defaultLanguageHint")}
          </FieldDescription>
        </Field>
        <Field className="gap-2">
          <FieldLabel htmlFor="default-visibility">
            {t("general.defaultVisibility")}
          </FieldLabel>
          <Controller
            control={control}
            name="defaultVisibility"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(next) => next && field.onChange(next)}
              >
                <SelectTrigger
                  id="default-visibility"
                  className="w-full"
                  aria-describedby="default-visibility-hint"
                >
                  <UsersIcon
                    className="text-muted-foreground"
                    aria-hidden="true"
                  />
                  <SelectValue>
                    {(selected: EVisibility) => visibilityLabel(selected)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {VISIBILITY_OPTIONS.map((visibility) => (
                    <SelectItem key={visibility} value={visibility}>
                      {visibilityLabel(visibility)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldDescription
            id="default-visibility-hint"
            className="text-[13px] leading-5"
          >
            {t("general.defaultVisibilityHint")}
          </FieldDescription>
        </Field>
      </div>
    </SettingsSection>
  )
}
