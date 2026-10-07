import {
  badRequest,
  requireCurrentDirectoryVersion,
  versionedCacheControl,
} from "~/lib/discovery/discovery-api.server";
import { maxCardIds, parseCardIds } from "~/lib/discovery/discovery-request";
import { listOrganizationSummariesByIds } from "~/lib/organizations/organizations";
import { createSupabaseAdminClient, createSupabasePublicClient } from "~/lib/supabase.server";

export async function loader({ request }: { request: Request }) {
  const ids = parseCardIds(new URL(request.url).searchParams);

  if (!ids) {
    return badRequest(`Pass between 1 and ${maxCardIds} comma-separated entry ids.`);
  }

  const supabase = createSupabasePublicClient();
  const { redirect, version } = await requireCurrentDirectoryVersion(request, supabase);

  if (redirect) {
    return redirect;
  }

  const cards = await listOrganizationSummariesByIds(supabase, ids, createSupabaseAdminClient());

  return Response.json({ version, cards }, { headers: { "Cache-Control": versionedCacheControl } });
}
