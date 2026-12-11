import {
  CodeXmlIcon,
  FilePlus2Icon,
  LightbulbIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router"

import { LanguageBadge } from "~/components/common/resource-badges"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "~/components/ui/command"
import { useDebounceValue } from "~/hooks/use-debounce-value"
import { useSnippetSearch } from "~/hooks/apis/use-snippet-api"
import { NAV_GROUPS } from "~/helpers/layout.helper"
import { usePermission } from "~/hooks/use-permission"
import { PATHS } from "~/shared/constants/routes.constant"
import { ETheme } from "~/shared/enums/common.enum"
import { useUiStore } from "~/stores/ui.store"

/** ⌘K / Ctrl+K: jump to any page, snippet or action. */
export function CommandPalette() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { canManage } = usePermission()
  const { resolvedTheme, setTheme } = useTheme()
  const open = useUiStore((state) => state.commandOpen)
  const setOpen = useUiStore((state) => state.setCommandOpen)
  const [keyword, setKeyword] = useState("")
  const debounced = useDebounceValue(keyword, 200)
  const { data: snippets = [] } = useSnippetSearch(debounced, open)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen(!useUiStore.getState().commandOpen)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [setOpen])

  const run = (action: () => void) => {
    setOpen(false)
    setKeyword("")
    action()
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title={t("header.searchLabel")}
      description={t("search.placeholder")}
    >
      <CommandInput
        placeholder={t("search.placeholder")}
        value={keyword}
        onValueChange={setKeyword}
      />
      <CommandList>
        <CommandEmpty>{t("search.empty")}</CommandEmpty>
        {snippets.length > 0 && (
          <CommandGroup heading={t("search.groups.snippets")}>
            {snippets.map((snippet) => (
              <CommandItem
                key={snippet.id}
                value={`snippet ${snippet.name} ${snippet.description}`}
                onSelect={() =>
                  run(() => navigate(PATHS.SNIPPET_DETAIL(snippet.id)))
                }
              >
                <CodeXmlIcon aria-hidden="true" />
                <span className="truncate font-medium">{snippet.name}</span>
                <span className="truncate text-muted-foreground">
                  {snippet.description}
                </span>
                <LanguageBadge
                  language={snippet.language}
                  short
                  className="ms-auto"
                />
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        <CommandGroup heading={t("search.groups.navigation")}>
          {NAV_GROUPS.flatMap((group) => group.items).map((item) => (
            <CommandItem
              key={item.key}
              value={`nav ${t(`nav.${item.key}`)}`}
              onSelect={() => run(() => navigate(item.to))}
            >
              <item.icon aria-hidden="true" />
              {t(`nav.${item.key}`)}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading={t("search.groups.actions")}>
          {canManage && (
            <CommandItem
              value={`action ${t("nav.createNew")} snippet`}
              onSelect={() => run(() => navigate(PATHS.SNIPPET_CREATE))}
            >
              <FilePlus2Icon aria-hidden="true" />
              {t("nav.createNew")} · {t("enums.resourceType.snippet")}
              <CommandShortcut>N</CommandShortcut>
            </CommandItem>
          )}
          <CommandItem
            value={`action ${t("nav.tips")}`}
            onSelect={() => run(() => navigate(PATHS.TIPS))}
          >
            <LightbulbIcon aria-hidden="true" />
            {t("nav.tips")}
            <CommandShortcut>T</CommandShortcut>
          </CommandItem>
          <CommandItem
            value={`action theme ${t("header.theme")}`}
            onSelect={() =>
              run(() =>
                setTheme(
                  resolvedTheme === ETheme.Dark ? ETheme.Light : ETheme.Dark
                )
              )
            }
          >
            {resolvedTheme === ETheme.Dark ? (
              <SunIcon aria-hidden="true" />
            ) : (
              <MoonIcon aria-hidden="true" />
            )}
            {t("header.theme")}:{" "}
            {resolvedTheme === ETheme.Dark
              ? t("header.light")
              : t("header.dark")}
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
