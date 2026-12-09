import { cn } from "~/lib/utils"

interface IBrandMarkProps {
  size?: "md" | "lg"
  className?: string
}

/** PI-CMS mark: the π glyph on brand green. */
export function BrandMark({ size = "md", className }: IBrandMarkProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-brand text-white",
        size === "md" ? "size-8 rounded-md" : "size-11 rounded-lg",
        className
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={size === "md" ? "size-[18px]" : "size-6"}
      >
        <path d="M4 7h16" />
        <path d="M9 7v11" />
        <path d="M15.5 7v8.5a2.5 2.5 0 0 0 4 2" />
      </svg>
    </span>
  )
}
