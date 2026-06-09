import { redirect } from "react-router";

import { resolveRequestLocale } from "~/lib/i18n";

export async function loader({ request }: { request: Request }) {
  const locale = await resolveRequestLocale(request);
  return redirect(`/${locale}`);
}
