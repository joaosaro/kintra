import { useMemo } from "react";
import { useRouteLoaderData } from "react-router";

import { useLocale } from "~/lib/i18n-react";

import { createCategoryCatalog } from "./catalog";

import type { CategoryCatalog } from "./catalog";
import type { CategoryRecord } from "./types";

/** Categories loaded by the root loader, localized for the current page. */
export function useCategories(): CategoryCatalog {
  const rootData = useRouteLoaderData("root") as { categories?: CategoryRecord[] } | undefined;
  const locale = useLocale();
  // Root revalidates after every action, returning an equal but new array; keying on the content
  // keeps the catalog (and everything depending on it, like map layers) stable.
  const records = rootData?.categories;
  // Serialize only when root data changes, not on every render of every consumer.
  const signature = useMemo(() => JSON.stringify(records ?? []), [records]);

  return useMemo(
    () => createCategoryCatalog(JSON.parse(signature) as CategoryRecord[], locale),
    [signature, locale],
  );
}
