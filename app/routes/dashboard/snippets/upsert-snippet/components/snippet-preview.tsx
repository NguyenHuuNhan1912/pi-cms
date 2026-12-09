import { EyeIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { CodeBlock } from "~/components/common/code-block"
import {
  CategoryBadge,
  LanguageBadge,
  StatusBadge,
  TagChip,
} from "~/components/common/resource-badges"
import type { TSnippetFormValues } from "~/helpers/schemas/snippet.schema"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"

import { InlineCodeText } from "../../components/inline-code-text"
import { SectionCard } from "../../components/section-card"
import { defaultFileName, languageFromFileName } from "../../utils"

/** Read-only preview of the form, rendered like the detail page. */
export function SnippetPreview({ values }: { values: TSnippetFormValues }) {
  const { t } = useTranslation("snippets")
  const { getCategory } = useLookups()
  const category = getCategory(values.categoryId)
  const notes = values.notes
    .split("\n")
    .map((note) => note.trim())
    .filter(Boolean)

  return (
    <>
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2.5 text-body-sm text-muted-foreground">
        <EyeIcon className="size-4" aria-hidden="true" />
        {t("form.previewHint")}
      </div>
      <SectionCard inset="md">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-mono text-h3 font-semibold break-all">
            {values.name || t("form.untitled")}
          </h2>
          <StatusBadge status={values.status} />
        </div>
        {values.description && (
          <p className="mt-1.5 text-body text-muted-foreground">
            {values.description}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <LanguageBadge language={values.language} />
          {category && (
            <CategoryBadge name={category.name} color={category.color} />
          )}
          {values.tags.map((tag) => (
            <TagChip key={tag} name={tag} />
          ))}
        </div>
        <div className="mt-5">
          <CodeBlock
            code={values.code || " "}
            language={values.language}
            fileName={
              values.fileName || defaultFileName(values.name, values.language)
            }
          />
        </div>
      </SectionCard>
      {values.usageCode.trim() && (
        <SectionCard title={t("detail.usageTitle")} inset="md">
          <CodeBlock
            code={values.usageCode}
            language={languageFromFileName(
              values.usageFileName,
              values.language
            )}
            fileName={values.usageFileName}
          />
        </SectionCard>
      )}
      {notes.length > 0 && (
        <SectionCard title={t("detail.notesTitle")} inset="md">
          <ul className="flex list-disc flex-col gap-2 ps-[18px] text-body">
            {notes.map((note, index) => (
              <li key={index}>
                <InlineCodeText text={note} />
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </>
  )
}
