import { cn } from "~/lib/utils"
import { CodeIcon, LayersIcon } from "lucide-react"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import {
  CategoryBadge,
  LanguageBadge,
  TagChip,
} from "~/components/common/resource-badges"
import { Skeleton } from "~/components/ui/skeleton"
import { dateHelper } from "~/helpers/date.helper"
import { useRelatedSnippets } from "~/hooks/apis/use-snippet-api"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ISnippet } from "~/shared/models/snippet.model"

import { SectionCard } from "../../components/section-card"

function DetailRow({
  label,
  children,
  last,
}: {
  label: ReactNode
  children: ReactNode
  last?: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3",
        last ? "pt-2.5" : "border-b border-border py-2.5"
      )}
    >
      <dt className="shrink-0 text-body-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-end text-body-sm font-medium">{children}</dd>
    </div>
  )
}

export function SnippetDetailsCard({ snippet }: { snippet: ISnippet }) {
  const { t, i18n } = useTranslation("snippets")
  const lang = i18n.resolvedLanguage ?? "en"
  const { getCategory, collections } = useLookups()
  const category = getCategory(snippet.categoryId)
  // The snippet's collections are the ones listing its category
  const collectionNames = collections
    .filter((collection) => category?.collectionIds.includes(collection.id))
    .map((collection) => collection.name)
    .join(", ")

  return (
    <SectionCard title={t("detail.details")}>
      <dl>
        <DetailRow label={t("fields.language")}>
          <LanguageBadge language={snippet.language} />
        </DetailRow>
        <DetailRow label={t("fields.collection")}>
          {collectionNames ? (
            <span
              className="inline-flex max-w-full items-center gap-1.5"
              title={collectionNames}
            >
              <LayersIcon
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="truncate">{collectionNames}</span>
            </span>
          ) : (
            "—"
          )}
        </DetailRow>
        <DetailRow label={t("fields.category")}>
          {category ? (
            <CategoryBadge name={category.name} color={category.color} />
          ) : (
            "—"
          )}
        </DetailRow>
        <DetailRow label={t("fields.fileName")}>
          <span className="font-mono text-xs break-all">
            {snippet.fileName || "—"}
          </span>
        </DetailRow>
        <DetailRow label={t("fields.slug")}>
          <span className="font-mono text-xs break-all">{snippet.slug}</span>
        </DetailRow>
        <DetailRow label={t("fields.created")}>
          {dateHelper.formatDate(snippet.createdAt, lang)}
        </DetailRow>
        <DetailRow label={t("fields.updated")}>
          {dateHelper.formatDateTime(snippet.updatedAt, lang)}
        </DetailRow>
        <DetailRow label={t("fields.tags")} last>
          <span className="flex flex-wrap justify-end gap-1">
            {snippet.tags.length
              ? snippet.tags.map((tag) => <TagChip key={tag} name={tag} />)
              : "—"}
          </span>
        </DetailRow>
      </dl>
    </SectionCard>
  )
}

export function RelatedSnippetsCard({ snippet }: { snippet: ISnippet }) {
  const { t } = useTranslation("snippets")
  const { data: related = [], isLoading } = useRelatedSnippets(snippet)

  return (
    <SectionCard
      title={t("detail.related")}
      action={
        <Link
          to={`${PATHS.SNIPPETS}?category=${snippet.categoryId}`}
          className="text-body-sm font-medium text-link underline underline-offset-4 hover:decoration-2"
        >
          {t("common:actions.seeAll")}
        </Link>
      }
    >
      {isLoading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      )}
      {!isLoading && related.length === 0 && (
        <p className="text-body-sm text-muted-foreground">
          {t("detail.noRelated")}
        </p>
      )}
      <ul>
        {related.map((item) => (
          <li key={item.id}>
            <Link
              to={PATHS.SNIPPET_DETAIL(item.id)}
              className="-mx-2.5 flex items-center gap-3 rounded-md p-2.5 text-foreground outline-none hover:bg-accent focus-visible:bg-accent"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-neutral-bg text-neutral-fg">
                <CodeIcon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-mono text-[13px] font-semibold">
                  {item.name}
                </span>
                <span className="block truncate text-caption text-muted-foreground">
                  {item.description}
                </span>
              </span>
              <LanguageBadge language={item.language} short />
            </Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
