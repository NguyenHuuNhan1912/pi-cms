import { ChevronsUpDownIcon, LayersIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "~/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover"

export interface ITaxonomyOption {
  id: string
  name: string
  /** Searchable alongside the name. */
  slug: string
  /** Category color square; collections show a layers icon instead. */
  color?: string
}

interface ITaxonomyMultiSelectProps {
  id?: string
  value: string[]
  onChange: (value: string[]) => void
  options: ITaxonomyOption[]
  placeholder: string
  /** Trigger text once something is picked. */
  selectedLabel: (count: number) => string
  searchPlaceholder: string
  /** No option matches the search. */
  noMatch: string
  /** There are no options at all. */
  noOptions: string
  /** aria-label of a chip's × button. */
  removeLabel: (name: string) => string
  "aria-describedby"?: string
}

/** Searchable multi-select with removable chips (categories or collections). */
export function TaxonomyMultiSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  selectedLabel,
  searchPlaceholder,
  noMatch,
  noOptions,
  removeLabel,
  "aria-describedby": describedBy,
}: ITaxonomyMultiSelectProps) {
  const [open, setOpen] = useState(false)
  const picked = value.flatMap(
    (optionId) => options.find((item) => item.id === optionId) ?? []
  )

  const toggle = (optionId: string) =>
    onChange(
      value.includes(optionId)
        ? value.filter((item) => item !== optionId)
        : [...value, optionId]
    )

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-describedby={describedBy}
              className="w-full justify-between font-normal"
            />
          }
        >
          <span className={picked.length ? "" : "text-placeholder"}>
            {picked.length ? selectedLabel(picked.length) : placeholder}
          </span>
          <ChevronsUpDownIcon
            className="text-muted-foreground"
            aria-hidden="true"
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-(--anchor-width) min-w-64 p-0"
        >
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList>
              <CommandEmpty>
                {options.length ? noMatch : noOptions}
              </CommandEmpty>
              {options.map((option) => (
                <CommandItem
                  key={option.id}
                  value={`${option.name} ${option.slug}`}
                  data-checked={value.includes(option.id)}
                  onSelect={() => toggle(option.id)}
                >
                  <OptionMark color={option.color} />
                  <span className="truncate">{option.name}</span>
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {picked.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {picked.map((option) => (
            <li
              key={option.id}
              className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-sm bg-muted ps-2 pe-1 text-caption font-medium"
            >
              <OptionMark color={option.color} />
              <span className="truncate">{option.name}</span>
              <button
                type="button"
                onClick={() => toggle(option.id)}
                aria-label={removeLabel(option.name)}
                className="inline-flex size-5 items-center justify-center rounded-xs text-muted-foreground hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <XIcon className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function OptionMark({ color }: { color?: string }) {
  return color ? (
    <span
      aria-hidden="true"
      className="size-2 shrink-0 rounded-[2px]"
      style={{ background: color }}
    />
  ) : (
    <LayersIcon
      className="size-3.5 shrink-0 text-muted-foreground"
      aria-hidden="true"
    />
  )
}
