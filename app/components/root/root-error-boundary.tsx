import { isRouteErrorResponse, useRouteLoaderData } from "react-router";

import { normalizeLocale, translate } from "~/lib/i18n";

import type { Route } from "../../+types/root";

export function RootErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const rootData = useRouteLoaderData("root") as { locale?: string } | undefined;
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
  } else if (error && error instanceof Error) {
    details = error.message;
    console.error(error);

    if (import.meta.env.DEV) {
      stack = error.stack;
    }
  }

  return (
    <main>
      <h1>{message}</h1>
      <p>{details}</p>
      {stack ? (
        <pre>
          <code>{stack}</code>
        </pre>
      ) : null}
    </main>
  );
}
