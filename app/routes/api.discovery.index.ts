import {
  redirectToDirectoryVersion,
  requireCurrentDirectoryVersion,
  versionedCacheControl,
} from "~/lib/discovery/discovery-api.server";
import {
  getDirectoryVersion,
  loadDiscoveryIndexEntries,
} from "~/lib/discovery/discovery-index.server";
import { createSupabasePublicClient } from "~/lib/supabase.server";

import type { DiscoveryIndex } from "~/lib/discovery/types";

export async function loader({ request }: { request: Request }) {
  const supabase = createSupabasePublicClient();
  const { redirect, url, version } = await requireCurrentDirectoryVersion(request, supabase);

  if (redirect) {
    return redirect;
  }

  const entries = await loadDiscoveryIndexEntries(supabase);

  // The directory changed while loading: don't cache this data under the old version.
  const versionAfterLoad = await getDirectoryVersion(supabase);

  if (versionAfterLoad !== version) {
    return redirectToDirectoryVersion(url, versionAfterLoad);
  }

  const index: DiscoveryIndex = { version, entries };

  return Response.json(index, { headers: { "Cache-Control": versionedCacheControl } });
}
