import { cn } from "~/lib/utils"
import { useRef, type KeyboardEvent, type ReactNode } from "react"

export interface IUnderlineTabItem<T extends string> {
  value: T
  label: ReactNode
  /** Count chip after the label; hidden when `undefined`. */
  count?: number
  /** Id of the panel this tab controls. */
  controls?: string
}

interface IUnderlineTabsProps<T extends string> {
  items: IUnderlineTabItem<T>[]
  value: T
  onValueChange: (value: T) => void
  "aria-label"?: string
  className?: string
}

/** Line tabs: 40 px, 2 px brand underline, count chips. Arrow keys move. */
export function UnderlineTabs<T extends string>({
  items,
  value,
  onValueChange,
  className,
  ...props
}: IUnderlineTabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"]
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const index = items.findIndex((item) => item.value === value)
    let next = index
    if (event.key === "ArrowLeft")
      next = (index - 1 + items.length) % items.length
    if (event.key === "ArrowRight") next = (index + 1) % items.length
    if (event.key === "Home") next = 0
    if (event.key === "End") next = items.length - 1
    onValueChange(items[next].value)
    const tabs =
      listRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")
    tabs?.[next]?.focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={props["aria-label"]}
      className={cn(
        "flex [scrollbar-width:none] gap-6 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)]",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={item.controls}
            tabIndex={active ? 0 : -1}
            onClick={() => onValueChange(item.value)}
            onKeyDown={handleKeyDown}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-2 border-b-2 px-0.5 text-sm whitespace-nowrap transition-colors outline-none focus-visible:rounded-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
              active
                ? "border-brand font-semibold text-foreground"
                : "border-transparent font-medium text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  "inline-flex h-5 items-center rounded-sm px-1.5 text-xs font-semibold",
                  active
                    ? "bg-primary-soft text-primary-soft-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
