import { issueFormToken } from "~/lib/security/form-guard.server";
import { sendErrorReport } from "~/lib/support/error-report.server";

/**
 * Bug reports from the 500 error page. The page cannot rely on loader data
 * (the root loader may be what failed), so it fetches its form token here.
 */
export function loader() {
  return Response.json({ token: issueFormToken() }, { headers: { "Cache-Control": "no-store" } });
}

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405 });
  }

  return sendErrorReport({ formData: await request.formData(), request });
}
