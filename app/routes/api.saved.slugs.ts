import { listSavedOrganizationSlugs } from "~/lib/saved/saved.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

/** The signed-in user's saved organization slugs; private and never cached. */
export async function loader({ request }: { request: Request }) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const slugs = user ? await listSavedOrganizationSlugs(supabase, user.id) : [];

  return Response.json({ slugs }, { headers });
}
