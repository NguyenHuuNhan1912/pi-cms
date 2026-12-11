import { ArrowDownUpIcon, CodeIcon, FolderIcon, XIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { FilterPanelCustom } from "~/components/customs/filter-panel-custom"
import { Button } from "~/components/ui/button"
import { useLookups } from "~/hooks/apis/use-taxonomy-api"
import { CODE_LANGUAGE_META } from "~/shared/constants/common.constant"
import { ECodeLanguage } from "~/shared/enums/common.enum"
import type { TSnippetSort } from "~/shared/models/snippet.model"

import { TagFilter } from "./tag-filter"
import { SNIPPET_SORTS, type useSnippetFilters } from "./use-snippet-filters"

interface ISnippetToolbarProps {
  filters: ReturnType<typeof useSnippetFilters>
}

/** Search ("/" to focus), language, category, tags, sort and Clear. */
export function SnippetToolbar({ filters }: ISnippetToolbarProps) {
  const { t } = useTranslation("snippets")
  const { categories } = useLookups()
  const { setFilters } = filters

  return (
    <FilterPanelCustom
      aria-label={t("filters.label")}
      className="p-4 max-sm:px-0 max-sm:pt-3 max-sm:pb-0"
      fields={[
        {
          key: "keyword",
          type: "keyword",
          value: filters.keyword,
          onChange: (keyword) => setFilters({ keyword }, { replace: true }),
          debounceMs: 300,
          shortcut: "/",
          placeholder: t("filters.searchPlaceholder"),
          "aria-label": t("filters.searchLabel"),
          className: "h-10 sm:h-9 sm:w-[300px]",
        },
        {
          key: "language",
          type: "select",
          value: filters.language,
          onChange: (language) =>
            setFilters({ language: language as ECodeLanguage | null }),
          icon: CodeIcon,
          "aria-label": t("filters.language"),
          allLabel: t("filters.allLanguages"),
          options: Object.values(ECodeLanguage).map((language) => ({
            value: language,
            label: CODE_LANGUAGE_META[language].label,
          })),
          className: "flex-1 sm:w-[160px] sm:flex-none",
        },
        {
          key: "category",
          type: "select",
          value: filters.categoryId,
          onChange: (categoryId) => setFilters({ categoryId }),
          icon: FolderIcon,
          "aria-label": t("filters.category"),
          allLabel: t("filters.allCategories"),
          options: categories.map((category) => ({
            value: category.id,
            label: category.name,
            color: category.color,
          })),
          className: "flex-1 sm:w-[170px] sm:flex-none",
        },
        {
          key: "tags",
          type: "custom",
          render: (
            <TagFilter
              value={filters.tags}
              onChange={(tags) => setFilters({ tags })}
            />
          ),
        },
        { key: "spacer", type: "spacer" },
        {
          key: "sort",
          type: "select",
          value: filters.sort,
          onChange: (sort) =>
            setFilters({ sort: (sort ?? "updated") as TSnippetSort }),
          icon: ArrowDownUpIcon,
          prefix: t("filters.sortPrefix"),
          "aria-label": t("filters.sort"),
          options: (Object.keys(SNIPPET_SORTS) as TSnippetSort[]).map(
            (sort) => ({ value: sort, label: t(`sort.${sort}`) })
          ),
          className: "sm:w-auto sm:min-w-[170px]",
          contentClassName: "min-w-44",
        },
        {
          key: "clear",
          type: "custom",
          render: (
            <Button
              variant="ghost"
              disabled={!filters.hasFilters}
              onClick={filters.clearFilters}
            >
              <XIcon aria-hidden="true" />
              {t("common:actions.clear")}
            </Button>
          ),
        },
      ]}
    />
  )
}
