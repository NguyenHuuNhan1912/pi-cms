import { cn } from "~/lib/utils"
import {
  ArrowLeftIcon,
  ClockIcon,
  FileQuestionIcon,
  LinkIcon,
  PencilIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router"
import { toast } from "~/lib/toast"

import { EmptyState } from "~/components/common/empty-state"
import {
  CategoryBadge,
  StatusBadge,
  TagChip,
} from "~/components/common/resource-badges"
import { UserAvatar } from "~/components/common/user-avatar"
import { Button, buttonVariants } from "~/components/ui/button"
import { Skeleton } from "~/components/ui/skeleton"
import { commonHelper } from "~/helpers/common.helper"
import { dateHelper } from "~/helpers/date.helper"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { usePermission } from "~/hooks/use-permission"
import {
  useMoreTips,
  useTipCategories,
  useTipDetail,
  useTipMutations,
} from "~/hooks/apis/use-tip-api"
import { PATHS } from "~/shared/constants/routes.constant"
import type { TTipVote } from "~/shared/models/tip.model"
import { useBreadcrumb } from "~/stores/breadcrumb.store"

import { TipFormDialog } from "../components/tip-form-dialog"
import { renderInline, TipBody } from "./components/tip-body"
import { TipToc } from "./components/tip-toc"

function BackLink() {
  const { t } = useTranslation("tips")
  return (
    <Link
      to={PATHS.TIPS}
      className="inline-flex w-fit items-center gap-1.5 text-body-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4" aria-hidden="true" />
      {t("article.allTips")}
    </Link>
  )
}

function MoreTips({ tipId }: { tipId: string }) {
  const { t } = useTranslation("tips")
  const { data: tips = [] } = useMoreTips(tipId)
  const { getCategory } = useTipCategories()
  if (!tips.length) return null

  return (
    <section
      aria-labelledby="more-tips-title"
      className="rounded-lg border border-border bg-card text-card-foreground"
    >
      <h2 id="more-tips-title" className="px-5 pt-5 text-h4">
        {t("article.moreTips")}
      </h2>
      <ul className="flex flex-col gap-3.5 px-5 pt-4 pb-5">
        {tips.map((tip) => (
          <li key={tip.id}>
            <Link
              to={PATHS.TIP_DETAIL(tip.slug)}
              className="group block text-foreground"
            >
              <span className="block text-body-sm font-semibold group-hover:underline">
                {tip.title}
              </span>
              <span className="text-body-sm text-muted-foreground">
                {getCategory(tip.categoryId)?.name} ·{" "}
                {t("minutes", { count: tip.readingMinutes })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ArticleSkeleton() {
  return (
    <div className="flex max-w-[720px] flex-col gap-5">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  )
}

export default function DetailTipPage() {
  const { t, i18n } = useTranslation("tips")
  const { id } = useParams()
  const { data: tip, isLoading, isError } = useTipDetail(id)
  const { getUser } = useLookups()
  const { getCategory } = useTipCategories()
  const { vote } = useTipMutations()
  const [editing, setEditing] = useState(false)
  const { canManage } = usePermission()
  const lang = i18n.resolvedLanguage ?? "en"

  useBreadcrumb(tip?.title)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <BackLink />
        <ArticleSkeleton />
      </div>
    )
  }

  if (isError || !tip) {
    return (
      <div className="flex flex-col gap-6">
        <BackLink />
        <div className="rounded-lg border border-border bg-card">
          <EmptyState
            icon={FileQuestionIcon}
            title={t("notFound.title")}
            description={t("notFound.description")}
            action={
              <Link
                to={PATHS.TIPS}
                className={buttonVariants({ variant: "outline" })}
              >
                {t("article.allTips")}
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  const author = getUser(tip.authorId)
  const category = getCategory(tip.categoryId)
  const toc = tip.body.flatMap((block) =>
    block.type === "heading" ? [{ id: block.id, text: block.text }] : []
  )

  const copyLink = async () => {
    const url = `${window.location.origin}${PATHS.TIP_DETAIL(tip.slug)}`
    if (await commonHelper.copyToClipboard(url))
      toast.success(t("toast.linkCopied"))
  }

  const handleVote = (value: TTipVote) =>
    vote.mutate({ id: tip.id, vote: value })

  return (
    <div className="flex flex-col gap-6">
      <BackLink />

      <div className="flex flex-wrap items-start gap-12">
        <div className="flex min-w-0 flex-[999_1_560px] justify-center">
          <article className="flex w-full max-w-[720px] min-w-0 flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <CategoryBadge name={category.name} color={category.color} />
              )}
              <StatusBadge status={tip.status} />
              <span className="inline-flex items-center gap-1.5 text-body-sm text-muted-foreground">
                <ClockIcon className="size-3.5" aria-hidden="true" />
                {t("minRead", { count: tip.readingMinutes })}
              </span>
            </div>

            <h1 className="text-[28px] leading-9 font-bold tracking-[-0.02em] text-foreground sm:text-display sm:font-bold">
              {tip.title}
            </h1>
            <p className="text-[17px] leading-7 text-muted-foreground sm:text-lg sm:leading-7">
              {renderInline(tip.lead)}
            </p>

            <div className="flex flex-wrap items-center gap-3 border-y border-border py-3.5">
              {author && (
                <UserAvatar
                  user={author}
                  size="lg"
                  className="size-10 text-[15px]"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-5 font-semibold">
                  {author?.name}
                </p>
                <p className="text-caption text-muted-foreground">
                  {t("article.byline", {
                    role: author?.jobTitle,
                    date: dateHelper.formatDate(tip.updatedAt, lang),
                  })}
                </p>
              </div>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <Button variant="outline" size="sm" onClick={copyLink}>
                  <LinkIcon aria-hidden="true" />
                  {t("actions.copyLink")}
                </Button>
                {canManage && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing(true)}
                  >
                    <PencilIcon aria-hidden="true" />
                    {t("actions.edit")}
                  </Button>
                )}
              </div>
            </div>

            <TipBody blocks={tip.body} />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-5 py-4">
              <div className="flex flex-wrap gap-1.5">
                {tip.tags.map((tag) => (
                  <TagChip key={tag} name={tag} />
                ))}
              </div>
              <div
                role="group"
                aria-label={t("article.helpful")}
                className="flex items-center gap-2"
              >
                <span className="text-body-sm text-muted-foreground">
                  {t("article.helpful")}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  aria-pressed={tip.myVote === "yes"}
                  disabled={vote.isPending}
                  onClick={() => handleVote("yes")}
                  className={cn(
                    tip.myVote === "yes" &&
                      "border-primary bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft"
                  )}
                >
                  <ThumbsUpIcon aria-hidden="true" />
                  {t("article.yes", { count: tip.helpfulYes })}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={tip.myVote === "no"}
                  disabled={vote.isPending}
                  onClick={() => handleVote("no")}
                  className={cn(tip.myVote === "no" && "bg-card shadow-sm")}
                >
                  {tip.myVote === "no" && <ThumbsDownIcon aria-hidden="true" />}
                  {t("article.no")}
                </Button>
              </div>
            </div>
          </article>
        </div>

        <aside className="flex w-full min-w-0 flex-col gap-4 lg:sticky lg:top-[88px] lg:max-w-[280px] lg:flex-[1_1_240px]">
          <TipToc items={toc} className="hidden lg:block" />
          <MoreTips tipId={tip.id} />
        </aside>
      </div>

      <TipFormDialog open={editing} onOpenChange={setEditing} tip={tip} />
    </div>
  )
}
