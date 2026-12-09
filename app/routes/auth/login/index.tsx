import {
  CodeXmlIcon,
  SearchIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"

import { CodeBlock } from "~/components/common/code-block"
import LoginForm from "~/components/forms/login-form"
import { LanguageMenu, ThemeMenu } from "~/components/header/preference-menus"
import { BrandMark } from "~/components/sidebar/brand-mark"
import { authHelper } from "~/helpers/auth.helper"
import i18n from "~/lib/i18n"
import { APP_NAME } from "~/shared/constants/common.constant"
import { ECodeLanguage } from "~/shared/enums/common.enum"

/** Signed-in users skip the login page. */
export const clientLoader = () => authHelper.handleProtectedRoute("AUTH_ONLY")

export function meta() {
  return [{ title: `${i18n.t("auth:meta.title")} — ${APP_NAME}` }]
}

const SAMPLE_CODE = `const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query, 400);

useEffect(() => {
  if (debouncedQuery) searchSnippets(debouncedQuery);
}, [debouncedQuery]);`

const FEATURES: { key: string; icon: LucideIcon }[] = [
  { key: "snippets", icon: CodeXmlIcon },
  { key: "search", icon: SearchIcon },
  { key: "team", icon: UsersIcon },
]

/** Brand panel: always dark, shown from 1024 px. */
function LoginHero() {
  const { t } = useTranslation(["auth", "common"])

  return (
    <aside className="hidden min-w-0 flex-[1_1_560px] flex-col justify-between gap-10 bg-code px-14 py-12 text-[#F9FAFB] lg:flex">
      <div className="flex items-center gap-3">
        <BrandMark size="lg" className="rounded-xl" />
        <div>
          <p className="text-lg font-bold tracking-tight">{APP_NAME}</p>
          <p className="text-body-sm text-[#919EAB]">
            {t("common:appTagline")}
          </p>
        </div>
      </div>

      <div className="flex max-w-[560px] flex-col gap-8">
        <h2 className="text-[40px] leading-[48px] font-bold tracking-[-0.03em]">
          {t("hero.title")}{" "}
          <span className="text-[#5BE49B]">{t("hero.highlight")}</span>
        </h2>

        <CodeBlock
          code={SAMPLE_CODE}
          language={ECodeLanguage.Tsx}
          fileName="SearchBar.tsx"
          lineNumbers
          className="shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)]"
        />

        <ul className="flex flex-col gap-[18px]">
          {FEATURES.map(({ key, icon: Icon }) => (
            <li key={key} className="flex items-start gap-3.5">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[rgba(0,167,111,0.16)] text-[#5BE49B]">
                <Icon aria-hidden="true" className="size-[18px]" />
              </span>
              <span>
                <span className="block text-[15px] font-semibold">
                  {t(`hero.features.${key}.title`)}
                </span>
                <span className="block text-body-sm text-[#919EAB]">
                  {t(`hero.features.${key}.description`)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-caption text-[#919EAB]">
        © {new Date().getFullYear()} {APP_NAME}
      </p>
    </aside>
  )
}

export default function LoginPage() {
  const { t } = useTranslation("auth")

  return (
    <div className="flex min-h-svh bg-background">
      <LoginHero />

      <main className="flex min-w-0 flex-[1_1_480px] flex-col bg-card px-4 py-4 sm:px-8 sm:py-6">
        <div className="flex items-center justify-between gap-2 lg:justify-end">
          {/* Brand on small screens, where the hero is hidden */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <BrandMark />
            <span className="text-base font-bold tracking-tight">
              {APP_NAME}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <LanguageMenu />
            <ThemeMenu />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="flex w-full max-w-[400px] flex-col gap-7">
            <div>
              <h1 className="text-h1">{t("title")}</h1>
              <p className="mt-1.5 text-body text-muted-foreground">
                {t("subtitle", { app: APP_NAME })}
              </p>
            </div>
            <LoginForm />
          </div>
        </div>
      </main>
    </div>
  )
}
