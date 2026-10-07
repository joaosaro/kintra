import { useEffect, useState } from "react";
import { useRouteLoaderData } from "react-router";

import type { AuthUser } from "~/lib/auth/user";

/**
 * Signed-in state from the root loader, plus the user's saved slugs fetched
 * from a private route so discovery HTML stays shareable. Refetches whenever
 * the root data revalidates (for example after saving).
 */
export function useSavedSlugs() {
  const rootData = useRouteLoaderData("root") as { user: AuthUser | null } | undefined;
  const isAuthenticated = Boolean(rootData?.user);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const controller = new AbortController();

    fetch("/api/saved/slugs", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Saved slugs request failed: ${response.status}`);
        }

        return response.json() as Promise<{ slugs: string[] }>;
      })
      .then(({ slugs }) => setSavedSlugs(slugs))
      .catch(() => {
        // Keep the last known saved state.
      });

    return () => controller.abort();
  }, [isAuthenticated, rootData]);

  return { isAuthenticated, savedSlugs: isAuthenticated ? savedSlugs : [] };
}
