import { cn } from "~/lib/utils"
import {
  AnchorIcon,
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  HistoryIcon,
  PencilIcon,
  StarIcon,
} from "lucide-react"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import {
  CategoryBadge,
  LanguageBadge,
  TagChip,
} from "~/components/common/resource-badges"
import { UserAvatar } from "~/components/common/user-avatar"
import { Button, buttonVariants } from "~/components/ui/button"
import { commonHelper } from "~/helpers/common.helper"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { useCopy } from "~/hooks/use-copy"
import { useSnippetAuthor } from "~/hooks/use-snippet-author"
import { SUPPORTED_LANGUAGES } from "~/shared/constants/common.constant"
import { PATHS } from "~/shared/constants/routes.constant"
import type { ISnippet } from "~/shared/models/snippet.model"

import { SnippetActionsMenu } from "../../components/snippet-actions-menu"
import type { ISnippetActions } from "../../components/use-snippet-actions"

interface ISnippetDetailHeaderProps {
  snippet: ISnippet
  actions: ISnippetActions
  onCopied: () => void
  favoritePending?: boolean
}

export function SnippetDetailHeader({
  snippet,
  actions,
  onCopied,
  favoritePending,
}: ISnippetDetailHeaderProps) {
  const { t, i18n } = useTranslation("snippets")
  const lang = i18n.resolvedLanguage ?? "en"
  const locale =
    SUPPORTED_LANGUAGES.find((item) => item.code === lang)?.locale ?? "en-US"
  const { getCategory } = useLookups()
  const { copied, copy } = useCopy()
  const category = getCategory(snippet.categoryId)
  const author = useSnippetAuthor()(snippet.createdBy)
  const TitleIcon = category?.slug.includes("hook") ? AnchorIcon : CodeIcon

  const handleCopy = async () => {
    if (await copy(snippet.code)) onCopied()
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Link
        to={PATHS.SNIPPETS}
        className="inline-flex w-fit items-center gap-1.5 text-body-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        {t("detail.back")}
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-[1_1_480px] gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-green-bg text-green-fg max-sm:hidden">
            <TitleIcon className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-[28px] leading-9 font-semibold tracking-[-0.02em] break-all max-sm:text-[24px] max-sm:leading-8">
                {snippet.name}
              </h1>
            </div>
            <p className="mt-1.5 max-w-[640px] text-body text-muted-foreground">
              {snippet.description}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <LanguageBadge language={snippet.language} />
              {category && (
                <CategoryBadge name={category.name} color={category.color} />
              )}
              {snippet.tags.map((tag) => (
                <TagChip key={tag} name={tag} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {actions.canManage && (
            <>
              <Button
                variant="outline"
                aria-pressed={snippet.isFavorite}
                disabled={favoritePending}
                onClick={() => actions.toggleFavorite(snippet)}
                className="px-3.5"
              >
                <StarIcon
                  aria-hidden="true"
                  className={cn(
                    snippet.isFavorite
                      ? "fill-current text-warning-solid"
                      : "text-muted-foreground"
                  )}
                />
                {snippet.isFavorite
                  ? t("detail.favorited")
                  : t("detail.favorite")}
              </Button>
              <Link
                to={PATHS.SNIPPET_EDIT(snippet.id)}
                className={buttonVariants({ variant: "outline" })}
              >
                <PencilIcon aria-hidden="true" />
                {t("common:actions.edit")}
              </Link>
            </>
          )}
          <Button onClick={handleCopy} className="min-w-[124px]">
            {copied ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <CopyIcon aria-hidden="true" />
            )}
            {copied ? t("common:actions.copied") : t("common:actions.copyCode")}
            <span aria-live="polite" className="sr-only">
              {copied ? t("common:toast.copied") : ""}
            </span>
          </Button>
          <SnippetActionsMenu
            snippet={snippet}
            actions={actions}
            hideView
            triggerVariant="outline"
            triggerSize="icon"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-body-sm text-muted-foreground">
        {author && (
          <span className="inline-flex items-center gap-2">
            <UserAvatar user={author} size="xs" className="size-[22px]" />
            <b className="font-semibold text-foreground">{author.name}</b>
          </span>
        )}
        <MetaItem icon={CalendarIcon}>
          {t("detail.created", {
            date: dateHelper.formatDate(snippet.createdAt, lang),
          })}
        </MetaItem>
        <MetaItem icon={HistoryIcon}>
          {t("detail.updated", {
            time: dateHelper.formatRelative(snippet.updatedAt, lang),
          })}
        </MetaItem>
        <MetaItem icon={CopyIcon}>
          {t("detail.copies", {
            count: snippet.copies,
            formatted: commonHelper.formatNumber(snippet.copies, locale),
          })}
        </MetaItem>
      </div>
    </div>
  )
}

function MetaItem({
  icon: Icon,
  children,
}: {
  icon: typeof CalendarIcon
  children: ReactNode
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-3.5" aria-hidden="true" />
      {children}
    </span>
  )
}
