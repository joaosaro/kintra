import {
  badRequest,
  requireCurrentDirectoryVersion,
  versionedCacheControl,
} from "~/lib/discovery/discovery-api.server";
import { maxSearchQueryLength, parseSearchQuery } from "~/lib/discovery/discovery-request";
import { searchDirectory } from "~/lib/discovery/discovery-search.server";
import { createSupabaseAdminClient, createSupabasePublicClient } from "~/lib/supabase.server";

export async function loader({ request }: { request: Request }) {
  const query = parseSearchQuery(new URL(request.url).searchParams);

  if (query === null) {
    return badRequest(`Search queries are limited to ${maxSearchQueryLength} characters.`);
  }

  const { redirect, version } = await requireCurrentDirectoryVersion(
    request,
    createSupabasePublicClient(),
  );

  if (redirect) {
    return redirect;
  }

  const hits = await searchDirectory(createSupabaseAdminClient(), query);

  return Response.json({ version, hits }, { headers: { "Cache-Control": versionedCacheControl } });
}
