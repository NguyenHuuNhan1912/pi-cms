import { zodResolver } from "@hookform/resolvers/zod"
import {
  CheckIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CodeIcon,
  EyeIcon,
  FileQuestionIcon,
  FolderIcon,
  Loader2Icon,
  PencilIcon,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
} from "react-hook-form"
import { useTranslation } from "react-i18next"
import { Link, useBlocker, useNavigate, useParams } from "react-router"
import { toast } from "~/lib/toast"

import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog"
import { Button, buttonVariants } from "~/components/ui/button"
import { Card } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Skeleton } from "~/components/ui/skeleton"
import { Textarea } from "~/components/ui/textarea"
import { commonHelper } from "~/helpers/common.helper"
import { dateHelper } from "~/helpers/date.helper"
import {
  snippetSchema,
  SNIPPET_LIMITS,
  type TSnippetFormValues,
} from "~/helpers/schemas/snippet.schema"
import {
  useCheckSlug,
  useSnippetDetail,
  useSnippetMutations,
} from "~/hooks/apis/use-snippet-api"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { useDebounceValue } from "~/hooks/use-debounce-value"
import { SnippetService } from "~/services/snippet.service"
import { CODE_LANGUAGE_META } from "~/shared/constants/common.constant"
import { MOCK_CURRENT_USER } from "~/shared/constants/mock-common.constant"
import { PATHS } from "~/shared/constants/routes.constant"
import { ECodeLanguage } from "~/shared/enums/common.enum"
import { EFormMode } from "~/shared/enums/form.enum"
import type { ISnippet } from "~/shared/models/snippet.model"
import { useBreadcrumb } from "~/stores/breadcrumb.store"

import { showActionToast } from "../components/action-toast"
import { SectionCard } from "../components/section-card"
import { defaultFileName, languageFromFileName } from "../utils"
import { CodeEditor } from "./components/code-editor"
import { FormField } from "./components/form-field"
import { PublishingCard } from "./components/publishing-card"
import { SnippetPreview } from "./components/snippet-preview"
import { TagsInput } from "./components/tags-input"
import { VisibilityOptions } from "./components/visibility-options"
import {
  defaultUsageFileName,
  snippetDraft,
  toFormValues,
  toPayload,
} from "./form.helper"

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const LANGUAGES = Object.values(ECodeLanguage)

/** Field order for focusing / summarising errors. */
const FIELD_ORDER: (keyof TSnippetFormValues)[] = [
  "name",
  "slug",
  "description",
  "code",
  "language",
  "categoryId",
  "tags",
]

export default function UpsertSnippetPage() {
  const { t } = useTranslation("snippets")
  const { id } = useParams()
  const mode = id ? EFormMode.Edit : EFormMode.Create
  const { data: snippet, isLoading, isError } = useSnippetDetail(id)
  useBreadcrumb(mode === EFormMode.Edit ? snippet?.name : t("form.createTitle"))

  if (mode === EFormMode.Edit && isLoading) return <FormSkeleton />
  if (mode === EFormMode.Edit && (isError || !snippet)) {
    return (
      <Card>
        <EmptyState
          icon={FileQuestionIcon}
          title={t("detail.notFoundTitle")}
          description={t("detail.notFoundDescription")}
          action={
            <Link to={PATHS.SNIPPETS} className={buttonVariants()}>
              {t("detail.back")}
            </Link>
          }
        />
      </Card>
    )
  }

  return (
    <SnippetForm key={snippet?.id ?? "new"} mode={mode} snippet={snippet} />
  )
}

interface ISnippetFormProps {
  mode: EFormMode
  snippet?: ISnippet
}

function SnippetForm({ mode, snippet }: ISnippetFormProps) {
  const { t, i18n } = useTranslation("snippets")
  const lang = i18n.resolvedLanguage ?? "en"
  const navigate = useNavigate()
  const { categories, getUser } = useLookups()
  const { create, update } = useSnippetMutations()
  const isEdit = mode === EFormMode.Edit

  // Create: pick up the autosaved draft once
  const [initialDraft] = useState(() => (isEdit ? null : snippetDraft.read()))
  const defaultValues = useMemo(
    () => initialDraft?.values ?? toFormValues(snippet),
    [initialDraft, snippet]
  )

  const form = useForm<TSnippetFormValues>({
    resolver: zodResolver(snippetSchema),
    defaultValues,
    mode: "onTouched",
  })
  const {
    control,
    register,
    setValue,
    getValues,
    formState: { errors, isDirty, isSubmitting, isSubmitted },
  } = form
  const values = useWatch({ control }) as TSnippetFormValues

  const [preview, setPreview] = useState(false)
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(
    initialDraft?.savedAt ?? null
  )
  const allowLeave = useRef(false)

  // Derived fields: slug and file name follow the name until edited.
  // Declared before the effects that read / reset them.
  const slugTouched = useRef(
    isEdit ||
      Boolean(
        initialDraft &&
        initialDraft.values.slug !==
          commonHelper.slugify(initialDraft.values.name)
      )
  )
  const fileNameTouched = useRef(
    isEdit ||
      Boolean(
        initialDraft &&
        initialDraft.values.fileName !==
          defaultFileName(
            initialDraft.values.name,
            initialDraft.values.language
          )
      )
  )

  // Re-render relative times ("2 min ago") every 30 s
  const [, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((tick) => tick + 1), 30_000)
    return () => clearInterval(timer)
  }, [])

  // Restored-draft notice with a Discard action
  useEffect(() => {
    if (!initialDraft) return
    showActionToast({
      tone: "info",
      title: t("toast.draftRestored"),
      description: t("toast.draftRestoredHint"),
      action: {
        label: t("form.discardDraft"),
        onClick: () => {
          snippetDraft.clear()
          setDraftSavedAt(null)
          form.reset(toFormValues())
          slugTouched.current = false
          fileNameTouched.current = false
        },
      },
    })
  }, [])

  // ── Derived fields: slug and file name follow the name ──
  useEffect(() => {
    if (!slugTouched.current) {
      setValue("slug", commonHelper.slugify(values.name), {
        shouldDirty: true,
        shouldValidate: isSubmitted,
      })
    }
    if (!fileNameTouched.current) {
      setValue("fileName", defaultFileName(values.name, values.language), {
        shouldDirty: true,
      })
    }
  }, [values.name, values.language, setValue, isSubmitted])

  // Usage file name follows the language while it is still `example.*`
  useEffect(() => {
    if (/^example\.\w+$/.test(getValues("usageFileName"))) {
      setValue("usageFileName", defaultUsageFileName(values.language))
    }
  }, [values.language, getValues, setValue])

  // ── Live slug availability ──
  const debouncedSlug = useDebounceValue(values.slug.trim(), 300)
  const slugToCheck = SLUG_PATTERN.test(debouncedSlug) ? debouncedSlug : ""
  const slugCheck = useCheckSlug(slugToCheck, snippet?.id)
  const slugSuggestion = (() => {
    const base = commonHelper.slugify(values.name)
    return base && base !== values.slug ? base : `${values.slug}-2`
  })()
  // "Taken" is derived from the live check, so schema re-validation can't drop it
  const slugTakenBy =
    slugCheck.data?.available === false && slugToCheck === values.slug.trim()
      ? (slugCheck.data.usedBy ?? "")
      : null
  const slugError =
    errors.slug?.message ??
    (slugTakenBy !== null
      ? t("validation.slugTaken", {
          name: slugTakenBy,
          suggestion: slugSuggestion,
        })
      : undefined)
  const slugChecking =
    Boolean(values.slug) &&
    (slugCheck.isFetching || debouncedSlug !== values.slug.trim())
  const slugAvailable =
    !slugError &&
    !slugChecking &&
    slugCheck.data?.available === true &&
    slugToCheck === values.slug.trim()

  // ── Autosave the create draft on this device ──
  const debouncedValues = useDebounceValue(values, 800)
  useEffect(() => {
    if (isEdit || !form.formState.isDirty || allowLeave.current) return
    setDraftSavedAt(snippetDraft.write(debouncedValues))
  }, [debouncedValues])

  // ── Leave guard ──
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !allowLeave.current &&
      isDirty &&
      currentLocation.pathname !== nextLocation.pathname
  )

  // ── Submit ──
  const fieldLabel = (field: keyof TSnippetFormValues) =>
    t(`fields.${field === "categoryId" ? "category" : field}`).toLowerCase()

  const onInvalid = (fieldErrors: FieldErrors<TSnippetFormValues>) => {
    const first = FIELD_ORDER.find((field) => fieldErrors[field])
    if (first) form.setFocus(first)
  }

  const submit = (intent: "save" | "continue") =>
    form.handleSubmit(async (formValues) => {
      // Re-check the slug: someone may have taken it meanwhile
      const check = await SnippetService.CheckSlug(formValues.slug, snippet?.id)
      if (!check.data.available) {
        await slugCheck.refetch()
        form.setFocus("slug")
        return
      }
      const payload = toPayload(formValues, snippet)
      try {
        const saved = snippet
          ? (await update.mutateAsync({ id: snippet.id, payload })).data
          : (await create.mutateAsync(payload)).data
        snippetDraft.clear()
        allowLeave.current = true
        showActionToast({
          title: snippet ? t("toast.updated") : t("toast.created"),
          description: saved.name,
        })
        if (intent === "save") {
          navigate(PATHS.SNIPPET_DETAIL(saved.id))
        } else if (!snippet) {
          navigate(PATHS.SNIPPET_EDIT(saved.id), { replace: true })
        } else {
          form.reset(toFormValues(saved))
          allowLeave.current = false
        }
      } catch {
        toast.error(t("toast.saveFailed"))
      }
    }, onInvalid)

  // ── Validation summary ──
  const errorFields = FIELD_ORDER.filter(
    (field) => errors[field] || (field === "slug" && slugError)
  )
  const issues = {
    count: errorFields.length,
    hint:
      errorFields.length === 1
        ? t("form.fixField", { field: fieldLabel(errorFields[0]) })
        : t("form.fixFields"),
  }

  const author = snippet ? getUser(snippet.authorId) : MOCK_CURRENT_USER
  const lastSaved = snippet
    ? dateHelper.formatRelative(snippet.updatedAt, lang)
    : draftSavedAt
      ? dateHelper.formatRelative(draftSavedAt, lang)
      : t("form.notSavedYet")
  const footerStatus = isEdit
    ? isDirty
      ? t("form.unsavedChanges")
      : t("form.allSaved")
    : draftSavedAt
      ? t("form.draftSaved", {
          time: dateHelper.formatRelative(draftSavedAt, lang),
        })
      : t("form.draftWillSave")

  const languageItems = LANGUAGES.map((language) => ({
    value: language,
    label: CODE_LANGUAGE_META[language].label,
  }))
  const categoryItems = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }))
  const usageLanguage = languageFromFileName(
    values.usageFileName,
    values.language
  )
  const cancelTo = snippet ? PATHS.SNIPPET_DETAIL(snippet.id) : PATHS.SNIPPETS

  return (
    <form
      noValidate
      onSubmit={(event) => submit("save")(event)}
      className="flex flex-col gap-6"
      aria-label={isEdit ? t("form.editTitle") : t("form.createTitle")}
    >
      <PageHeader
        back={
          snippet
            ? { to: PATHS.SNIPPET_DETAIL(snippet.id), label: snippet.name }
            : { to: PATHS.SNIPPETS, label: t("list.title") }
        }
        title={isEdit ? t("form.editTitle") : t("form.createTitle")}
        description={
          isEdit ? t("form.editDescription") : t("form.createDescription")
        }
        actions={
          <Button
            type="button"
            variant="outline"
            aria-pressed={preview}
            onClick={() => setPreview((value) => !value)}
          >
            {preview ? (
              <PencilIcon aria-hidden="true" />
            ) : (
              <EyeIcon aria-hidden="true" />
            )}
            {preview ? t("form.backToEdit") : t("common:actions.preview")}
          </Button>
        }
      />

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          {preview && <SnippetPreview values={values} />}

          {/* Kept mounted in preview so field refs and state survive */}
          <div className={preview ? "hidden" : "flex flex-col gap-6"}>
            <SectionCard
              inset="md"
              title={t("form.basicInfo")}
              description={t("form.basicInfoHint")}
            >
              <div className="flex flex-col gap-5">
                <FormField
                  htmlFor="snippet-name"
                  label={t("fields.name")}
                  required
                  hint={t("form.nameHint")}
                  hintId="snippet-name-hint"
                  error={errors.name?.message}
                >
                  <Input
                    id="snippet-name"
                    autoComplete="off"
                    placeholder={t("form.namePlaceholder")}
                    aria-invalid={Boolean(errors.name) || undefined}
                    aria-describedby="snippet-name-hint"
                    {...register("name")}
                  />
                </FormField>

                <FormField
                  htmlFor="snippet-slug"
                  label={t("fields.slug")}
                  required
                  hint={t("form.slugHint")}
                  hintId="snippet-slug-hint"
                  error={slugError}
                  success={
                    slugAvailable && (
                      <>
                        <CircleCheckIcon
                          className="mt-0.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {t("form.slugAvailable")}
                      </>
                    )
                  }
                >
                  <div
                    className={
                      slugError
                        ? "flex h-9 items-center overflow-hidden rounded-md border border-error-border bg-card ring-3 ring-error-bg"
                        : "flex h-9 items-center overflow-hidden rounded-md border border-input bg-card transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring-soft"
                    }
                  >
                    <span className="flex h-full items-center border-e border-input bg-muted px-2.5 text-body-sm text-muted-foreground">
                      snippets/
                    </span>
                    <input
                      id="snippet-slug"
                      autoComplete="off"
                      spellCheck={false}
                      aria-invalid={Boolean(slugError) || undefined}
                      aria-describedby="snippet-slug-hint"
                      className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] text-foreground outline-none placeholder:text-placeholder"
                      placeholder="use-throttle"
                      {...register("slug")}
                      // Empty slug → follow the name again
                      onChangeCapture={(event) => {
                        slugTouched.current = event.currentTarget.value !== ""
                      }}
                    />
                    <span className="flex pe-3" aria-hidden="true">
                      {slugError ? (
                        <CircleAlertIcon className="size-4 text-destructive-text" />
                      ) : slugChecking ? (
                        <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
                      ) : slugAvailable ? (
                        <CheckIcon className="size-4 text-success-fg" />
                      ) : null}
                    </span>
                  </div>
                </FormField>

                <FormField
                  htmlFor="snippet-description"
                  label={t("fields.description")}
                  aside={
                    <span
                      className={
                        values.description.length > SNIPPET_LIMITS.DESCRIPTION
                          ? "text-caption font-medium text-destructive-text"
                          : "text-caption text-muted-foreground"
                      }
                    >
                      {values.description.length} / {SNIPPET_LIMITS.DESCRIPTION}
                    </span>
                  }
                  hint={t("form.descriptionHint")}
                  hintId="snippet-description-hint"
                  error={errors.description?.message}
                >
                  <Textarea
                    id="snippet-description"
                    rows={3}
                    placeholder={t("form.descriptionPlaceholder")}
                    aria-invalid={Boolean(errors.description) || undefined}
                    aria-describedby="snippet-description-hint"
                    className="min-h-[82px] resize-y text-body"
                    {...register("description")}
                  />
                </FormField>
              </div>
            </SectionCard>

            <SectionCard
              inset="md"
              title={t("form.code")}
              description={t("form.codeHint")}
            >
              <div className="flex flex-col gap-5">
                <FormField
                  htmlFor="snippet-code"
                  label={t("fields.code")}
                  required
                  hint={t("form.codeFieldHint")}
                  hintId="snippet-code-hint"
                  error={errors.code?.message}
                >
                  <Controller
                    control={control}
                    name="code"
                    render={({ field, fieldState }) => (
                      <CodeEditor
                        id="snippet-code"
                        textareaRef={field.ref}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        language={values.language}
                        fileName={values.fileName}
                        onFileNameChange={(value) => {
                          fileNameTouched.current = value !== ""
                          setValue("fileName", value, { shouldDirty: true })
                        }}
                        fileNameLabel={t("fields.fileName")}
                        fileNamePlaceholder={defaultFileName(
                          "snippet",
                          values.language
                        )}
                        placeholder={t("form.codePlaceholder")}
                        minLines={8}
                        invalid={Boolean(fieldState.error)}
                        describedBy="snippet-code-hint"
                        actions={
                          <Controller
                            control={control}
                            name="language"
                            render={({ field: languageField }) => (
                              <Select
                                items={languageItems}
                                value={languageField.value}
                                onValueChange={(value) =>
                                  languageField.onChange(value as ECodeLanguage)
                                }
                              >
                                <SelectTrigger
                                  size="sm"
                                  aria-label={t("fields.language")}
                                  className="gap-1.5 rounded-sm border-grey-500/24 bg-transparent ps-2 pe-1.5 text-xs text-grey-300 hover:bg-grey-500/16 data-[size=sm]:h-7"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {languageItems.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value}
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                        }
                      />
                    )}
                  />
                </FormField>

                <FormField
                  htmlFor="snippet-usage"
                  label={t("fields.usage")}
                  optional
                  hint={t("form.usageHint")}
                >
                  <Controller
                    control={control}
                    name="usageCode"
                    render={({ field }) => (
                      <CodeEditor
                        id="snippet-usage"
                        textareaRef={field.ref}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        language={usageLanguage}
                        fileName={values.usageFileName}
                        onFileNameChange={(value) =>
                          setValue("usageFileName", value, {
                            shouldDirty: true,
                          })
                        }
                        fileNameLabel={t("fields.usageFileName")}
                        fileNamePlaceholder="example.tsx"
                        placeholder={t("form.usagePlaceholder")}
                        minLines={3}
                      />
                    )}
                  />
                </FormField>
              </div>
            </SectionCard>

            <SectionCard inset="md" title={t("form.notes")}>
              <FormField
                htmlFor="snippet-notes"
                label={t("fields.notes")}
                optional
                hint={t("form.notesHint")}
                hintId="snippet-notes-hint"
              >
                <Textarea
                  id="snippet-notes"
                  rows={3}
                  placeholder={t("form.notesPlaceholder")}
                  aria-describedby="snippet-notes-hint"
                  className="min-h-[82px] resize-y text-body"
                  {...register("notes")}
                />
              </FormField>
            </SectionCard>
          </div>
        </div>

        <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <SectionCard inset="md" title={t("form.classification")}>
            <div className="flex flex-col gap-5">
              <FormField
                htmlFor="snippet-language"
                label={t("fields.programmingLanguage")}
                required
                error={errors.language?.message}
              >
                <Controller
                  control={control}
                  name="language"
                  render={({ field, fieldState }) => (
                    <Select
                      items={languageItems}
                      value={field.value}
                      onValueChange={(value) =>
                        field.onChange(value as ECodeLanguage)
                      }
                    >
                      <SelectTrigger
                        id="snippet-language"
                        ref={field.ref}
                        aria-invalid={Boolean(fieldState.error) || undefined}
                        className="w-full gap-2"
                      >
                        <CodeIcon
                          className="text-muted-foreground"
                          aria-hidden="true"
                        />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {languageItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>

              <FormField
                htmlFor="snippet-category"
                label={t("fields.category")}
                required
                error={errors.categoryId?.message}
              >
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field, fieldState }) => (
                    <Select
                      items={categoryItems}
                      value={field.value || null}
                      onValueChange={(value) => {
                        field.onChange(value ?? "")
                        field.onBlur()
                      }}
                    >
                      <SelectTrigger
                        id="snippet-category"
                        ref={field.ref}
                        aria-invalid={Boolean(fieldState.error) || undefined}
                        className="w-full gap-2"
                      >
                        <FolderIcon
                          className="text-muted-foreground"
                          aria-hidden="true"
                        />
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
              </FormField>

              <FormField
                htmlFor="snippet-tags"
                label={t("fields.tags")}
                hint={t("form.tagsHint", { max: SNIPPET_LIMITS.TAGS })}
                hintId="snippet-tags-hint"
                error={errors.tags?.message}
              >
                <Controller
                  control={control}
                  name="tags"
                  render={({ field, fieldState }) => (
                    <TagsInput
                      id="snippet-tags"
                      inputRef={field.ref}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      max={SNIPPET_LIMITS.TAGS}
                      invalid={Boolean(fieldState.error)}
                      describedBy="snippet-tags-hint"
                    />
                  )}
                />
              </FormField>

              <div className="flex flex-col gap-2">
                <span
                  id="snippet-visibility-label"
                  className="text-sm leading-5 font-medium"
                >
                  {t("fields.visibility")}
                </span>
                <Controller
                  control={control}
                  name="visibility"
                  render={({ field }) => (
                    <VisibilityOptions
                      labelId="snippet-visibility-label"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>
          </SectionCard>

          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <PublishingCard
                status={field.value}
                onStatusChange={field.onChange}
                lastSaved={lastSaved}
                author={author}
                issues={issues}
              />
            )}
          />
        </aside>
      </div>

      {/* Sticky action bar */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-md max-sm:bottom-2 max-sm:px-4 max-sm:py-3">
        <span
          className="inline-flex items-center gap-2 text-body-sm text-muted-foreground"
          aria-live="polite"
        >
          <CircleCheckIcon
            className="size-4 text-success-solid"
            aria-hidden="true"
          />
          {footerStatus}
        </span>
        <div className="flex gap-2 max-sm:w-full">
          <Link
            to={cancelTo}
            className={buttonVariants({
              variant: "ghost",
              className: "max-sm:hidden",
            })}
          >
            {t("common:actions.cancel")}
          </Link>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={(event) => submit("continue")(event)}
            className="max-sm:flex-1"
          >
            {t("form.saveContinue")}
          </Button>
          <Button
            type="submit"
            loading={isSubmitting}
            className="max-sm:flex-1"
          >
            {!isSubmitting && <CheckIcon aria-hidden="true" />}
            {t("form.save")}
          </Button>
        </div>
      </div>

      <AlertDialog
        open={blocker.state === "blocked"}
        onOpenChange={(open) => !open && blocker.reset?.()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-h4">
              {t("leave.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isEdit
                ? t("leave.editDescription")
                : t("leave.createDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("leave.stay")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => blocker.proceed?.()}
            >
              {t("leave.leave")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <div className="flex flex-wrap gap-6">
        <Skeleton className="h-[600px] min-w-0 flex-[999_1_560px] rounded-lg" />
        <Skeleton className="h-[600px] min-w-0 flex-[1_1_340px] rounded-lg" />
      </div>
    </div>
  )
}
