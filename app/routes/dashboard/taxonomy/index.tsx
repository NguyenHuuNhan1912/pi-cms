import { cn } from "~/lib/utils"
import { LayersIcon } from "lucide-react"
import { useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { Link, useLocation } from "react-router"

import { PageHeader } from "~/components/common/page-header"
import { buttonVariants } from "~/components/ui/button"
import {
  useCategoryList,
  useCollectionList,
  useTagList,
} from "~/hooks/apis/use-taxonomy-manage-api"
import { CategoriesCard } from "~/routes/dashboard/taxonomy/components/categories-card"
import { CollectionsSection } from "~/routes/dashboard/taxonomy/components/collections-section"
import { TagsCard } from "~/routes/dashboard/taxonomy/components/tags-card"
import { PATHS } from "~/shared/constants/routes.constant"

type TTaxonomyTab = "categories" | "tags" | "collections"

const TAB_PATHS: Record<TTaxonomyTab, string> = {
  categories: PATHS.CATEGORIES,
  tags: PATHS.TAGS,
  collections: PATHS.COLLECTIONS,
}

const tabFromPath = (pathname: string): TTaxonomyTab => {
  if (pathname.startsWith(PATHS.TAGS)) return "tags"
  if (pathname.startsWith(PATHS.COLLECTIONS)) return "collections"
  return "categories"
}

/**
 * `/categories`, `/tags` and `/collections` share this page: every section is
 * visible (as in the design); the route picks the active tab and scrolls to it.
 */
export default function TaxonomyPage() {
  const { t } = useTranslation("taxonomy")
  const { pathname } = useLocation()
  const active = tabFromPath(pathname)
  const categories = useCategoryList()
  const tags = useTagList()
  const collections = useCollectionList()

  const categoriesRef = useRef<HTMLDivElement>(null)
  const tagsRef = useRef<HTMLDivElement>(null)
  const collectionsRef = useRef<HTMLDivElement>(null)
  const previous = useRef<TTaxonomyTab | null>(null)

  useEffect(() => {
    if (previous.current === active) return
    const isFirst = previous.current === null
    previous.current = active
    if (isFirst && active === "categories") return
    const sectionRefs = {
      categories: categoriesRef,
      tags: tagsRef,
      collections: collectionsRef,
    }
    sectionRefs[active].current?.scrollIntoView({
      behavior: isFirst ? "auto" : "smooth",
      block: "start",
    })
  }, [active])

  const counts: Record<TTaxonomyTab, number | undefined> = {
    categories: categories.data?.length,
    tags: tags.data?.length,
    collections: collections.data?.length,
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Link
            to={PATHS.COLLECTIONS}
            className={buttonVariants({ variant: "outline" })}
          >
            <LayersIcon aria-hidden="true" />
            {t("manageCollections")}
          </Link>
        }
      />

      <nav
        aria-label={t("sections")}
        className="flex gap-6 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)]"
      >
        {(Object.keys(TAB_PATHS) as TTaxonomyTab[]).map((tab) => {
          const selected = tab === active
          return (
            <Link
              key={tab}
              to={TAB_PATHS[tab]}
              aria-current={selected ? "page" : undefined}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 border-b-2 px-0.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                selected
                  ? "border-brand font-semibold text-foreground"
                  : "border-transparent font-medium text-muted-foreground hover:text-foreground"
              )}
            >
              {t(`nav.${tab}`)}
              <span
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-sm px-1.5 text-xs font-semibold",
                  selected
                    ? "bg-primary-soft text-primary-soft-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {counts[tab] ?? "–"}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="flex flex-wrap items-start gap-6">
        <div
          ref={categoriesRef}
          className="min-w-0 shrink grow-[999] basis-[560px] scroll-mt-20"
        >
          <CategoriesCard
            categories={categories.data ?? []}
            isLoading={categories.isLoading}
          />
        </div>
        <div
          ref={tagsRef}
          className="min-w-0 shrink grow basis-[360px] scroll-mt-20"
        >
          <TagsCard tags={tags.data ?? []} isLoading={tags.isLoading} />
        </div>
      </div>

      <div ref={collectionsRef} className="scroll-mt-20">
        <CollectionsSection
          collections={collections.data ?? []}
          isLoading={collections.isLoading}
        />
      </div>
    </div>
  )
}
