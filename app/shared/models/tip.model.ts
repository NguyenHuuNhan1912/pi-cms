import type { ECodeLanguage, EResourceStatus } from "~/shared/enums/common.enum"
import type { IBasePagination } from "~/shared/models/common.model"

/** Tip categories (React, TypeScript, API…) are specific to articles. */
export interface ITipCategory {
  id: string
  name: string
  color: string
}

/**
 * Article body as structured blocks. Text fields support inline code
 * wrapped in backticks, e.g. "React matches children by `key`."
 */
export type TTipBlock =
  | { type: "heading"; id: string; text: string }
  | { type: "paragraph"; text: string }
  | {
      type: "code"
      language: ECodeLanguage
      code: string
      fileName?: string
      /** Red "Avoid" or green "Prefer" label above the code. */
      label?: "avoid" | "prefer"
    }
  | {
      type: "callout"
      tone: "info" | "warning" | "success"
      title: string
      text: string
    }
  | { type: "list"; ordered?: boolean; items: string[] }

export type TTipVote = "yes" | "no"

export interface ITip {
  id: string
  slug: string
  title: string
  /** One line under the title in lists. */
  summary: string
  /** Lead paragraph at the top of the article. */
  lead: string
  categoryId: string
  /** Tag names without `#`. */
  tags: string[]
  readingMinutes: number
  authorId: string
  status: EResourceStatus
  featured: boolean
  readers: number
  helpfulYes: number
  helpfulNo: number
  /** The signed-in user's vote. */
  myVote: TTipVote | null
  body: TTipBlock[]
  createdAt: string
  updatedAt: string
}

export interface ITipParams extends IBasePagination {
  keyword?: string
  status?: EResourceStatus
  categoryId?: string
}

export type TTipCounts = Record<"all" | EResourceStatus, number>

export type TTipPayload = Pick<
  ITip,
  | "title"
  | "summary"
  | "lead"
  | "categoryId"
  | "tags"
  | "readingMinutes"
  | "status"
>
