import {
  data,
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from "react-router";
import { useMemo } from "react";
import { I18nextProvider } from "react-i18next";

import type { Route } from "./+types/root";
import { isAppRole, toAuthUser } from "~/lib/auth/user";
import {
  createI18n,
  normalizeLocale,
  resolveRequestLocale,
  translate,
} from "~/lib/i18n";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import "./styles/global.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const rootData = useRouteLoaderData("root") as
    | { locale: "en" | "pt" }
    | undefined;
  const locale = rootData?.locale ?? "pt";

  return (
    <html lang={locale}>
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
  );
}

export async function loader({ request }: Route.LoaderArgs) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return data(
      { locale: await resolveRequestLocale(request), user: null },
      { headers },
    );
  }

  const [{ data: roleRecord }, { data: profileRecord }] = await Promise.all([
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("locale")
      .eq("id", user.id)
      .maybeSingle(),
  ]);
  const role = isAppRole(roleRecord?.role) ? roleRecord.role : "member";
  const locale = await resolveRequestLocale(request, profileRecord?.locale);

  return data(
    { locale, user: toAuthUser(user, role, locale) },
    { headers },
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  const i18n = useMemo(
    () => createI18n(loaderData.locale),
    [loaderData.locale],
  );
  return (
    <I18nextProvider i18n={i18n}>
      <Outlet />
    </I18nextProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const rootData = useRouteLoaderData("root") as
    | { locale?: string }
    | undefined;
  const locale = normalizeLocale(rootData?.locale) ?? "pt";
  let message = translate(locale, "Oops!");
  let details = translate(locale, "An unexpected error occurred.");
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : translate(locale, "Error");
    details =
      error.status === 404
        ? translate(locale, "The requested page could not be found.")
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main>
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
