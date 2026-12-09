import { FileQuestionIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useNavigate, useParams } from "react-router"

import { CodeBlock } from "~/components/common/code-block"
import { EmptyState } from "~/components/common/empty-state"
import { UserAvatar } from "~/components/common/user-avatar"
import { buttonVariants } from "~/components/ui/button"
import { Card } from "~/components/ui/card"
import { Skeleton } from "~/components/ui/skeleton"
import { dateHelper } from "~/helpers/date.helper"
import {
  useSnippetDetail,
  useSnippetMutations,
} from "~/hooks/apis/use-snippet-api"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ISnippet } from "~/shared/models/snippet.model"
import { useBreadcrumb } from "~/stores/breadcrumb.store"

import { DeleteSnippetDialog } from "../components/delete-snippet-dialog"
import { InlineCodeText } from "../components/inline-code-text"
import { SectionCard } from "../components/section-card"
import { UnderlineTabs } from "../components/underline-tabs"
import { useSnippetActions } from "../components/use-snippet-actions"
import { SnippetDetailHeader } from "./components/snippet-detail-header"
import {
  RelatedSnippetsCard,
  SnippetDetailsCard,
} from "./components/snippet-side-cards"

type TDetailTab = "code" | "usage" | "notes" | "history"

const PANEL_ID = "snippet-detail-panel"

export default function DetailSnippetPage() {
  const { t } = useTranslation("snippets")
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: snippet, isLoading, isError } = useSnippetDetail(id)
  const { trackCopy } = useSnippetMutations()
  const {
    actions,
    pendingDelete,
    setPendingDelete,
    confirmDelete,
    isDeleting,
  } = useSnippetActions({ onDeleted: () => navigate(PATHS.SNIPPETS) })
  useBreadcrumb(snippet?.name)

  if (isLoading) return <DetailSkeleton />

  if (isError || !snippet) {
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

  const onCopied = () => trackCopy.mutate(snippet.id)

  return (
    <div className="flex flex-col gap-6">
      <SnippetDetailHeader
        snippet={snippet}
        actions={actions}
        onCopied={onCopied}
      />

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          <SnippetContent snippet={snippet} onCopied={onCopied} />
        </div>
        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <SnippetDetailsCard snippet={snippet} />
          <RelatedSnippetsCard snippet={snippet} />
        </aside>
      </div>

      <DeleteSnippetDialog
        snippet={pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
      />
    </div>
  )
}

/**
 * Code tab = the overview from the design (code, then the usage and notes
 * cards). Usage / Notes / History focus the card on that section.
 */
function SnippetContent({
  snippet,
  onCopied,
}: {
  snippet: ISnippet
  onCopied: () => void
}) {
  const { t } = useTranslation("snippets")
  const [tab, setTab] = useState<TDetailTab>("code")

  const tabs = [
    { value: "code" as const, label: t("detail.tabs.code") },
    { value: "usage" as const, label: t("detail.tabs.usage") },
    { value: "notes" as const, label: t("detail.tabs.notes") },
    {
      value: "history" as const,
      label: t("detail.tabs.history"),
      count: snippet.history.length,
    },
  ].map((item) => ({ ...item, controls: PANEL_ID }))

  return (
    <>
      <section className="min-w-0 rounded-lg border border-border bg-card text-card-foreground">
        <UnderlineTabs
          aria-label={t("detail.tabs.label")}
          items={tabs}
          value={tab}
          onValueChange={setTab}
          className="px-4 sm:px-5"
        />
        <div id={PANEL_ID} role="tabpanel" className="p-4 sm:p-5">
          {tab === "code" && (
            <CodeBlock
              code={snippet.code}
              language={snippet.language}
              fileName={snippet.fileName}
              highlightLines={snippet.highlightLines}
              onCopied={onCopied}
            />
          )}
          {tab === "usage" && <UsageContent snippet={snippet} />}
          {tab === "notes" && <NotesList notes={snippet.notes} />}
          {tab === "history" && <HistoryList snippet={snippet} />}
        </div>
      </section>

      {tab === "code" && snippet.usage && (
        <SectionCard
          title={t("detail.usageTitle")}
          description={snippet.usage.description}
        >
          <CodeBlock
            code={snippet.usage.code}
            language={snippet.usage.language}
            fileName={snippet.usage.fileName}
          />
        </SectionCard>
      )}
      {tab === "code" && snippet.notes.length > 0 && (
        <SectionCard title={t("detail.notesTitle")}>
          <NotesList notes={snippet.notes} />
        </SectionCard>
      )}
    </>
  )
}

function UsageContent({ snippet }: { snippet: ISnippet }) {
  const { t } = useTranslation("snippets")
  if (!snippet.usage) {
    return (
      <p className="text-body-sm text-muted-foreground">
        {t("detail.noUsage")}
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      {snippet.usage.description && (
        <p className="text-body-sm text-muted-foreground">
          {snippet.usage.description}
        </p>
      )}
      <CodeBlock
        code={snippet.usage.code}
        language={snippet.usage.language}
        fileName={snippet.usage.fileName}
      />
    </div>
  )
}

function NotesList({ notes }: { notes: string[] }) {
  const { t } = useTranslation("snippets")
  if (!notes.length) {
    return (
      <p className="text-body-sm text-muted-foreground">
        {t("detail.noNotes")}
      </p>
    )
  }
  return (
    <ul className="flex list-disc flex-col gap-2 ps-[18px] text-body marker:text-muted-foreground">
      {notes.map((note, index) => (
        <li key={index}>
          <InlineCodeText text={note} />
        </li>
      ))}
    </ul>
  )
}

function HistoryList({ snippet }: { snippet: ISnippet }) {
  const { t, i18n } = useTranslation("snippets")
  const lang = i18n.resolvedLanguage ?? "en"
  const { getUser } = useLookups()

  return (
    <ol className="flex flex-col">
      {snippet.history.map((entry, index) => {
        const author = getUser(entry.authorId)
        return (
          <li
            key={entry.version}
            className="relative flex gap-3 pb-5 last:pb-0"
          >
            {index < snippet.history.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute start-[13px] top-8 bottom-1 w-px bg-border"
              />
            )}
            {author ? (
              <UserAvatar user={author} size="sm" />
            ) : (
              <span className="size-7 shrink-0 rounded-full bg-muted" />
            )}
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-body-sm">
                <span className="inline-flex h-5 items-center rounded-xs bg-muted px-1.5 font-mono text-xs font-semibold">
                  v{entry.version}
                </span>
                <span className="font-medium text-foreground">
                  {entry.summary}
                </span>
                {entry.version === snippet.version && (
                  <span className="text-xs font-semibold text-success-fg">
                    {t("detail.currentVersion")}
                  </span>
                )}
              </p>
              <p className="mt-1 text-caption text-muted-foreground">
                {author?.name ?? "—"} ·{" "}
                <time dateTime={entry.updatedAt}>
                  {dateHelper.formatDateTime(entry.updatedAt, lang)}
                </time>
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <Skeleton className="h-5 w-32" />
      <div className="flex gap-4">
        <Skeleton className="size-12 rounded-md" />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-5 w-72" />
        </div>
      </div>
      <div className="flex flex-wrap gap-6">
        <Skeleton className="h-96 min-w-0 flex-[999_1_560px] rounded-lg" />
        <Skeleton className="h-96 min-w-0 flex-[1_1_320px] rounded-lg" />
      </div>
    </div>
  )
}
