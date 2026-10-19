import { useEffect, useMemo } from "react";
import { I18nextProvider } from "react-i18next";
import { Outlet } from "react-router";

import { createI18n } from "~/lib/i18n";

import { NavigationProgress } from "./navigation-progress";

import type { Route } from "../../+types/root";

export function RootApp({ loaderData }: Route.ComponentProps) {
  const i18n = useMemo(() => createI18n(loaderData.locale), [loaderData.locale]);

  useEffect(() => {
    void import("~/lib/analytics.client").then(({ initAnalytics }) => initAnalytics());
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <NavigationProgress />
      <Outlet />
    </I18nextProvider>
  );
}
