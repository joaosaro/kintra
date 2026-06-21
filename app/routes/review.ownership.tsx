import { data, redirect } from "react-router";

import { OwnershipReviewPage } from "~/features/ownership/components/ownership-review-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import {
  listPendingOrganizationClaims,
  reviewOrganizationClaim,
} from "~/lib/ownership/ownership.server";

import type { Route } from "./+types/review.ownership";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/ownership"),
  );

  return data({ claims: await listPendingOrganizationClaims(supabase) }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/ownership"),
  );
  const formData = await request.formData();
  const decision = String(formData.get("decision") ?? "");

  if (decision === "approved" || decision === "rejected" || decision === "needs_information") {
    await reviewOrganizationClaim(
      supabase,
      String(formData.get("claimId") ?? ""),
      decision,
      String(formData.get("reviewNote") ?? "").trim() || null,
    );
  }

  return redirect(localizePath(locale, "/review/ownership"), { headers });
}

export default function OwnershipReview({ loaderData }: Route.ComponentProps) {
  return <OwnershipReviewPage claims={loaderData.claims} />;
}
