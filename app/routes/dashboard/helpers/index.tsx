import { PlusIcon, SearchIcon, UploadIcon, WrenchIcon } from "lucide-react"
import { useRef, useState, type ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "~/lib/toast"

import { DataPagination } from "~/components/common/data-pagination"
import { EmptyState } from "~/components/common/empty-state"
import { PageHeader } from "~/components/common/page-header"
import { Button } from "~/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Skeleton } from "~/components/ui/skeleton"
import {
  useHelperCategories,
  useHelperCounts,
  useHelperList,
  useHelperMutations,
} from "~/hooks/apis/use-helper-api"
import { useDebounceValue } from "~/hooks/use-debounce-value"
import { ECodeLanguage } from "~/shared/enums/common.enum"
import type { THelperSort } from "~/shared/models/helper.model"

import { HelperCard } from "./components/helper-card"
import { HelperFilters } from "./components/helper-filters"
import {
  HelperFormDialog,
  type THelperDraft,
} from "./components/helper-form-dialog"

const PAGE_SIZE = 10
const SORTS: THelperSort[] = ["copies", "updatedAt", "name"]
const DEFAULT_LANGUAGES = [ECodeLanguage.TypeScript, ECodeLanguage.JavaScript]
const IMPORT_ACCEPT = ".ts,.tsx,.js,.jsx,.mjs,.py"

const LANGUAGE_BY_EXTENSION: Record<string, ECodeLanguage> = {
  ts: ECodeLanguage.TypeScript,
  tsx: ECodeLanguage.TypeScript,
  js: ECodeLanguage.JavaScript,
  jsx: ECodeLanguage.JavaScript,
  mjs: ECodeLanguage.JavaScript,
  py: ECodeLanguage.Python,
}

/** Reads an uploaded source file into a draft for the "Add helper" form. */
async function fileToDraft(file: File): Promise<THelperDraft> {
  const code = await file.text()
  const [base, extension = ""] = file.name.split(/\.(?=[^.]+$)/)
  const language = LANGUAGE_BY_EXTENSION[extension.toLowerCase()]
  const name = base.replace(/[^\w$]/g, "_")
  const pattern = name.replace(/\$/g, "\\$")
  // The function's parameter list, when we can spot it
  const match = code.match(
    new RegExp(
      `${pattern}\\s*(?:=\\s*(?:async\\s*)?)?(\\([^)]*\\)[^{=]*?)(?:=>|\\{|:)`
    )
  )
  return {
    name,
    language: language ?? ECodeLanguage.TypeScript,
    fileName: `utils/${file.name}`,
    signature: match?.[1]?.trim() ?? "",
    code,
  }
}

export default function HelpersPage() {
  const { t } = useTranslation("helpers")
  const [keyword, setKeyword] = useState("")
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [languages, setLanguages] = useState<ECodeLanguage[]>(DEFAULT_LANGUAGES)
  const [sortBy, setSortBy] = useState<THelperSort>("copies")
  const [page, setPage] = useState(1)
  /** `null` until the user toggles: the first card starts expanded. */
  const [expandedIds, setExpandedIds] = useState<Set<string> | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [draft, setDraft] = useState<THelperDraft | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const debouncedKeyword = useDebounceValue(keyword.trim(), 300)
  const filterParams = {
    keyword: debouncedKeyword || undefined,
    languages,
  }
  const { dataList, totalPage, totalElement, isLoading } = useHelperList({
    ...filterParams,
    categoryId: categoryId ?? undefined,
    sortBy,
    page,
    size: PAGE_SIZE,
  })
  const { data: counts } = useHelperCounts(filterParams)
  const { categories, getCategory } = useHelperCategories()
  const { trackCopy } = useHelperMutations()

  // Back to the first page whenever the result set changes shape
  // (adjusted during render instead of in an effect: no extra paint)
  const filterKey = JSON.stringify([
    debouncedKeyword,
    categoryId,
    languages,
    sortBy,
  ])
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey)
    setPage(1)
  }

  const isExpanded = (id: string) =>
    expandedIds ? expandedIds.has(id) : id === dataList[0]?.id

  const toggle = (id: string) =>
    setExpandedIds((current) => {
      const next = new Set(current ?? (dataList[0] ? [dataList[0].id] : []))
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (file.size > 256 * 1024) {
      toast.error(t("messages.fileTooLarge"))
      return
    }
    setDraft(await fileToDraft(file))
    setFormOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon aria-hidden="true" />
              {t("importFromFile")}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept={IMPORT_ACCEPT}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleImport}
            />
            <Button
              onClick={() => {
                setDraft(null)
                setFormOpen(true)
              }}
            >
              <PlusIcon aria-hidden="true" />
              {t("addHelper")}
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-start gap-6">
        <HelperFilters
          className="w-full lg:max-w-[260px] lg:flex-[1_1_220px]"
          categories={categories}
          counts={counts}
          categoryId={categoryId}
          onCategoryChange={setCategoryId}
          languages={languages}
          onLanguagesChange={setLanguages}
        />

        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-[320px]">
              <InputGroupAddon className="ps-3">
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder={t("search")}
                aria-label={t("searchLabel")}
              />
            </InputGroup>
            <span className="hidden flex-1 sm:block" />
            <span
              className="flex-1 text-body-sm text-muted-foreground sm:flex-none"
              aria-live="polite"
            >
              {t("count", { count: totalElement })}
            </span>
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as THelperSort)}
              items={SORTS.map((value) => ({
                value,
                label: t(`sort.${value}`),
              }))}
            >
              <SelectTrigger
                className="w-auto min-w-[170px]"
                aria-label={t("sortLabel")}
              >
                <span className="text-muted-foreground">{t("sortPrefix")}</span>
                <SelectValue className="truncate" />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((value) => (
                  <SelectItem key={value} value={value}>
                    {t(`sort.${value}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5"
              >
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))
          ) : dataList.length ? (
            dataList.map((helper) => (
              <HelperCard
                key={helper.id}
                helper={helper}
                category={getCategory(helper.categoryId)}
                expanded={isExpanded(helper.id)}
                onToggle={() => toggle(helper.id)}
                onCopied={() => trackCopy.mutate(helper.id)}
              />
            ))
          ) : (
            <div className="rounded-lg border border-border bg-card">
              <EmptyState
                icon={WrenchIcon}
                title={t("empty.title")}
                description={t("empty.description")}
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setKeyword("")
                      setCategoryId(null)
                      setLanguages(DEFAULT_LANGUAGES)
                    }}
                  >
                    {t("empty.reset")}
                  </Button>
                }
              />
            </div>
          )}

          {totalPage > 1 && (
            <DataPagination
              page={page}
              totalPages={totalPage}
              onPageChange={setPage}
              className="justify-center pt-2"
            />
          )}
        </div>
      </div>

      <HelperFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        draft={draft}
        onCreated={(helper) => {
          setCategoryId(null)
          setSortBy("updatedAt")
          if (!languages.includes(helper.language)) {
            setLanguages([...languages, helper.language])
          }
          setExpandedIds(new Set([helper.id]))
        }}
      />
    </div>
  )
}
