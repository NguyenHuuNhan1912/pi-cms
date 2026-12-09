import { cn } from "~/lib/utils"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { Button } from "~/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { PAGE_SIZE_OPTIONS } from "~/shared/constants/common.constant"

/** 1 … 4 5 6 … 31 — always first, last, current ±1. */
function getPageItems(page: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  const items: (number | "ellipsis")[] = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(totalPages - 1, page + 1)
  if (start > 2) items.push("ellipsis")
  for (let index = start; index <= end; index++) items.push(index)
  if (end < totalPages - 1) items.push("ellipsis")
  items.push(totalPages)
  return items
}

interface IDataPaginationProps {
  /** 1-based. */
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  pageSize?: number
  onPageSizeChange?: (size: number) => void
  className?: string
}

/** Compact pager with ellipsis and an optional page-size control. */
export function DataPagination({
  page,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  className,
}: IDataPaginationProps) {
  const { t } = useTranslation()
  const pages = Math.max(totalPages, 1)

  return (
    <div className={cn("flex flex-wrap items-center gap-4", className)}>
      {pageSize !== undefined && onPageSizeChange && (
        <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
          <span>{t("table.rowsPerPage")}</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          >
            <SelectTrigger
              size="sm"
              className="w-[72px]"
              aria-label={t("table.rowsPerPage")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("table.previousPage")}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        {getPageItems(page, pages).map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center text-body-sm text-muted-foreground"
            >
              …
            </span>
          ) : (
            <Button
              key={item}
              variant={item === page ? "outline" : "ghost"}
              size="icon-sm"
              aria-label={t("table.goToPage", { page: item })}
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                "text-body-sm",
                item === page &&
                  "border-primary bg-primary-soft font-semibold text-primary-soft-foreground hover:bg-primary-soft"
              )}
            >
              {item}
            </Button>
          )
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("table.nextPage")}
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </nav>
    </div>
  )
}
