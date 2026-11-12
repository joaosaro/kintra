import { useMemo } from "react";
import { useRouteLoaderData } from "react-router";

import { useLocale } from "~/lib/i18n-react";

import { createCategoryCatalog } from "./catalog";

import type { CategoryCatalog } from "./catalog";
import type { CategoryRecord } from "./types";

/** Categories loaded by the root loader, localized for the current page. */
export function useCategories(): CategoryCatalog {
  const rootData = useRouteLoaderData("root") as { categories?: CategoryRecord[] } | undefined;
  const records = rootData?.categories;
  const locale = useLocale();

  return useMemo(() => createCategoryCatalog(records ?? [], locale), [records, locale]);
}
