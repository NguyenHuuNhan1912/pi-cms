import { cn } from "~/lib/utils"
import {
  BellIcon,
  LanguagesIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "react-router"

import { PageHeader } from "~/components/common/page-header"
import { Skeleton } from "~/components/ui/skeleton"
import { useSettings } from "~/hooks/apis/use-settings-api"
import { AppearanceSection } from "~/routes/dashboard/settings/components/appearance-section"
import { GeneralSection } from "~/routes/dashboard/settings/components/general-section"
import { LanguageSection } from "~/routes/dashboard/settings/components/language-section"
import { NotificationsSection } from "~/routes/dashboard/settings/components/notifications-section"
import { ProfileSection } from "~/routes/dashboard/settings/components/profile-section"
import type { TSettingsSectionId } from "~/routes/dashboard/settings/components/settings-section"

const SECTIONS: { id: TSettingsSectionId; icon: LucideIcon }[] = [
  { id: "general", icon: SettingsIcon },
  { id: "appearance", icon: SunIcon },
  { id: "language", icon: LanguagesIcon },
  { id: "profile", icon: UserIcon },
  { id: "notifications", icon: BellIcon },
]

const isSectionId = (value: string): value is TSettingsSectionId =>
  SECTIONS.some((section) => section.id === value)

export default function SettingsPage() {
  const { t } = useTranslation("settings")
  const { hash } = useLocation()
  const navigate = useNavigate()
  const { data, isLoading } = useSettings()
  const [active, setActive] = useState<TSettingsSectionId>("general")
  const navListRef = useRef<HTMLUListElement>(null)

  // < 1024 px the nav is a horizontal strip: keep the active item visible.
  useEffect(() => {
    const list = navListRef.current
    const link = list?.querySelector<HTMLElement>(`a[href="#${active}"]`)
    if (!list || !link || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({
      left: link.offsetLeft - list.offsetLeft - 16,
      behavior: "smooth",
    })
  }, [active])

  // `/settings#profile` (profile menu) scrolls to that card once it is rendered.
  useEffect(() => {
    const id = hash.slice(1)
    if (!data || !isSectionId(id)) return
    requestAnimationFrame(() => {
      setActive(id)
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }, [hash, data])

  // Highlight the last card whose top passed the header; the last card at the bottom of the page.
  useEffect(() => {
    if (!data) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const atBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4
        let current: TSettingsSectionId = SECTIONS[0].id
        for (const { id } of SECTIONS) {
          const top = document.getElementById(id)?.getBoundingClientRect().top
          if (top !== undefined && top <= 120) current = id
        }
        if (atBottom && window.scrollY > 0)
          current = SECTIONS[SECTIONS.length - 1].id
        setActive(current)
      })
    }
    window.addEventListener("scroll", update, { passive: true })
    return () => {
      window.removeEventListener("scroll", update)
      cancelAnimationFrame(frame)
    }
  }, [data])

  const onNavClick = (event: MouseEvent, id: TSettingsSectionId) => {
    event.preventDefault()
    setActive(id)
    if (hash === `#${id}`) {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    } else {
      navigate({ hash: id }, { replace: true, preventScrollReset: true })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <nav
          aria-label={t("sectionsLabel")}
          className="-mx-4 px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-[88px] lg:w-[220px] lg:shrink-0"
        >
          <ul
            ref={navListRef}
            className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5"
          >
            {SECTIONS.map(({ id, icon: Icon }) => {
              const selected = active === id
              return (
                <li key={id} className="shrink-0">
                  <a
                    href={`#${id}`}
                    aria-current={selected ? "location" : undefined}
                    onClick={(event) => onNavClick(event, id)}
                    className={cn(
                      "flex h-[38px] items-center gap-2.5 rounded-md px-3 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      selected
                        ? "bg-primary-soft font-semibold text-primary-soft-foreground"
                        : "font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden="true" />
                    {t(`nav.${id}`)}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-6 lg:max-w-[860px]">
          {isLoading || !data ? (
            Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-72 rounded-lg" />
            ))
          ) : (
            <>
              <GeneralSection value={data.general} />
              <AppearanceSection />
              <LanguageSection value={data.regional} />
              <ProfileSection value={data.profile} />
              <NotificationsSection value={data.notifications} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
