import { StarIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { cn } from "~/lib/utils"
import type { ISnippet } from "~/shared/models/snippet.model"

interface IFavoriteToggleProps {
  snippet: ISnippet
  onToggle: () => void
  /** Read-only users only see the star of a favorite. */
  readOnly?: boolean
  className?: string
}

/** Filled amber star on favorites; an outline star appears on row hover. */
export function FavoriteToggle({
  snippet,
  onToggle,
  readOnly,
  className,
}: IFavoriteToggleProps) {
  const { t } = useTranslation("snippets")
  if (readOnly) {
    return snippet.isFavorite ? (
      <StarIcon
        role="img"
        aria-label={t("tabs.favorites")}
        className={cn("size-4 fill-current text-warning-solid", className)}
      />
    ) : null
  }
  return (
    <button
      type="button"
      aria-pressed={snippet.isFavorite}
      aria-label={
        snippet.isFavorite
          ? t("detail.removeFavorite")
          : t("detail.addFavorite")
      }
      onClick={onToggle}
      className={cn(
        "flex rounded-xs outline-none focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring",
        snippet.isFavorite
          ? "text-warning-solid"
          : "text-muted-foreground opacity-0 group-hover/row:opacity-100 group-focus-visible/row:opacity-100 hover:text-warning-solid",
        className
      )}
    >
      <StarIcon
        className={cn("size-4", snippet.isFavorite && "fill-current")}
        aria-hidden="true"
      />
    </button>
  )
}
