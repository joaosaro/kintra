import { Links, Meta, Scripts, ScrollRestoration, useRouteLoaderData } from "react-router";

import type { ReactNode } from "react";

type RootLayoutProps = {
  children: ReactNode;
};

export function RootLayout({ children }: RootLayoutProps) {
  const rootData = useRouteLoaderData("root") as { locale: "en" | "pt" } | undefined;
  const locale = rootData?.locale ?? "pt";

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FDFDFC" />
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
