import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router"

import type { Route } from "./+types/root"
import "./app.css"
import { AppProviders } from "~/providers"
import { APP_NAME } from "~/shared/constants/common.constant"

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
]

export const meta: Route.MetaFunction = () => [
  { name: "theme-color", content: "#00A76F" },
  { title: `${APP_NAME} — Developer Knowledge Management` },
  {
    name: "description",
    content: "Reusable, reviewed snippets, components, helpers and tips.",
  },
]

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  )
}

/** Shown while the SPA boots. */
export function HydrateFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background">
      <span
        aria-label="Loading"
        className="size-8 animate-spin rounded-full border-2 border-border border-t-brand"
      />
    </div>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!"
  let details = "An unexpected error occurred."
  let stack: string | undefined

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error"
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message
    stack = error.stack
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center gap-3 p-8">
      <h1 className="text-h1">{message}</h1>
      <p className="text-body text-muted-foreground">{details}</p>
      {stack && (
        <pre className="w-full overflow-x-auto rounded-lg bg-code p-4 text-mono text-code-foreground">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  )
}
