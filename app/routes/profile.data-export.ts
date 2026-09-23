import { requireUser } from "~/lib/auth/require-user.server";
import { normalizeLocale } from "~/lib/i18n";
import { exportAccountData } from "~/lib/legal/account-data.server";

import type { Route } from "./+types/profile.data-export";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, user } = await requireUser(request, `/${locale}/profile`);
  const accountData = await exportAccountData(user);
  headers.set("Content-Disposition", `attachment; filename="kintrae-account-data-${user.id}.json"`);
  headers.set("Content-Type", "application/json; charset=utf-8");

  return new Response(JSON.stringify(accountData, null, 2), { headers });
}

export function action() {
  throw new Response("Method not allowed", { headers: { Allow: "GET" }, status: 405 });
}
