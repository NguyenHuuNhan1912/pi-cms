import { cn } from "~/lib/utils"
import type { ReactNode } from "react"

import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs"

export interface ISegmentedTabItem<T extends string> {
  value: T
  label: ReactNode
  count?: number
}

interface ISegmentedTabsProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  items: ISegmentedTabItem<T>[]
  "aria-label": string
  className?: string
}

/** Design "segmented" tabs: 32 px muted track, 24 px triggers, 13 px labels. */
export function SegmentedTabs<T extends string>({
  value,
  onValueChange,
  items,
  className,
  ...props
}: ISegmentedTabsProps<T>) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn("max-w-full", className)}
    >
      <TabsList
        aria-label={props["aria-label"]}
        className="h-8! max-w-full justify-start gap-0.5 overflow-x-auto p-1"
      >
        {items.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="h-6 flex-none rounded-sm px-3 text-[13px] font-medium text-muted-foreground data-active:bg-card data-active:font-semibold data-active:text-foreground dark:data-active:border-transparent dark:data-active:bg-card"
          >
            {item.label}
            {item.count !== undefined && (
              <span className="tabular-nums">{item.count}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
