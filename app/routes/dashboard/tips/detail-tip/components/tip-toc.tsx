import { cn } from "~/lib/utils"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

export interface ITocItem {
  id: string
  text: string
}

/** Tracks which heading is in the upper part of the viewport. */
function useActiveHeading(idsKey: string) {
  const [active, setActive] = useState<string | null>(
    idsKey.split("|")[0] || null
  )

  // New headings: start from the first one (during render, no effect)
  const [prevIdsKey, setPrevIdsKey] = useState(idsKey)
  if (prevIdsKey !== idsKey) {
    setPrevIdsKey(idsKey)
    setActive(idsKey.split("|")[0] || null)
  }

  useEffect(() => {
    const ids = idsKey ? idsKey.split("|") : []
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element))
    if (!elements.length) return

    const visible = new Map<string, boolean>()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          visible.set(entry.target.id, entry.isIntersecting)
        )
        const firstVisible = ids.find((id) => visible.get(id))
        if (firstVisible) {
          setActive(firstVisible)
          return
        }
        // Between headings: keep the last one scrolled past
        const passed = elements.filter(
          (element) => element.getBoundingClientRect().top < 120
        )
        if (passed.length) setActive(passed[passed.length - 1].id)
      },
      { rootMargin: "-88px 0px -55% 0px" }
    )
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [idsKey])

  return [active, setActive] as const
}

interface ITipTocProps {
  items: ITocItem[]
  className?: string
}

/** "On this page" card with the active section highlighted. */
export function TipToc({ items, className }: ITipTocProps) {
  const { t } = useTranslation("tips")
  // A string key keeps the observer stable across renders
  const [active, setActive] = useActiveHeading(
    items.map((item) => item.id).join("|")
  )

  if (!items.length) return null

  return (
    <nav
      aria-labelledby="tip-toc-title"
      className={cn("rounded-lg border border-border bg-card p-5", className)}
    >
      <div className="flex flex-col gap-1.5 border-s border-border">
        <h2
          id="tip-toc-title"
          className="ms-3 text-overline text-muted-foreground uppercase"
        >
          {t("article.onThisPage")}
        </h2>
        {items.map((item) => {
          const isActive = item.id === active
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault()
                document
                  .getElementById(item.id)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
                history.replaceState(null, "", `#${item.id}`)
                setActive(item.id)
              }}
              className={cn(
                "-ms-px block border-s-2 py-1 ps-3 text-[13px] leading-5 transition-colors",
                isActive
                  ? "border-brand font-semibold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {item.text}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
