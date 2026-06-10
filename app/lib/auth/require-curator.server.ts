import { redirect } from "react-router";
import { localizePath, resolveRequestLocale } from "~/lib/i18n";
import { isAppRole } from "~/lib/auth/user";
import { createSupabaseServerClient } from "~/lib/supabase.server";

export async function requireCurator(request: Request, returnPath: string) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    const search = new URLSearchParams({ next: returnPath });
    const locale = await resolveRequestLocale(request);
    throw redirect(`${localizePath(locale, "/login")}?${search.toString()}`, { headers });
  }

  const { data: roleRecord } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  const role = isAppRole(roleRecord?.role) ? roleRecord.role : "member";

  if (role !== "curator" && role !== "admin") {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  return { headers, role, supabase, user };
}
