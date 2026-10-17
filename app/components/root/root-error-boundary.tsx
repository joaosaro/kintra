import { isRouteErrorResponse, Link, useLocation, useRouteLoaderData } from "react-router";

import { Wordmark } from "~/components/brand";
import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { localeFromPathname, localizePath, normalizeLocale, translate } from "~/lib/i18n";

import { ErrorReportForm } from "./error-report-form";
import * as styles from "./root-error-boundary.css";

import type { Route } from "../../+types/root";

/**
 * Global fallback for errors that escape a route. It must work without root
 * loader data (the root loader may be what failed), so it reads the locale from
 * the URL and renders a minimal shell instead of the full site header. Raw
 * exception messages are logged, never shown, outside development.
 */
export function RootErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const location = useLocation();
  const rootData = useRouteLoaderData("root") as { locale?: string } | undefined;
  const locale = normalizeLocale(rootData?.locale) ?? localeFromPathname(location.pathname) ?? "pt";
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const homePath = localizePath(locale, "/");
  let stack: string | undefined;

  if (!isRouteErrorResponse(error)) {
    console.error(error);

    if (import.meta.env.DEV && error instanceof Error) {
      stack = error.stack ?? error.message;
    }
  }

  const title = notFound
    ? translate(locale, "Page not found")
    : translate(locale, "Something went wrong");
  const description = notFound
    ? translate(locale, "The link may be broken, or the page may have moved.")
    : translate(locale, "We could not load this page. Please try again in a moment.");

  return (
    <div className={styles.page}>
      <title>{`${title} - Kintrae`}</title>
      <header className={styles.header}>
        <Link
          className={styles.homeLink}
          to={homePath}
          aria-label={translate(locale, "Back to map")}
        >
          <Wordmark size={26} />
        </Link>
      </header>
      <main className={styles.main}>
        <p className={styles.code} aria-hidden="true">
          {status}
        </p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
        <div className={styles.actions}>
          {notFound ? null : (
            <Button variant="primary" onClick={() => window.location.reload()}>
              {translate(locale, "Try again")}
            </Button>
          )}
          <ButtonLink
            leadingIcon={<Icon name="map-pin" />}
            reloadDocument
            to={homePath}
            variant={notFound ? "primary" : "secondary"}
          >
            {translate(locale, "Back to map")}
          </ButtonLink>
          <Button
            leadingIcon={<Icon name="arrow-left" />}
            variant="quiet"
            onClick={() => window.history.back()}
          >
            {translate(locale, "Go back")}
          </Button>
        </div>
        {notFound ? null : (
          <ErrorReportForm
            errorMessage={error instanceof Error ? error.message : undefined}
            errorName={error instanceof Error ? error.name : undefined}
            locale={locale}
            pathname={location.pathname}
            status={status}
          />
        )}
        {stack ? (
          <details className={styles.details}>
            <summary>Error details (development only)</summary>
            <pre className={styles.stack}>
              <code>{stack}</code>
            </pre>
          </details>
        ) : null}
      </main>
    </div>
  );
}
