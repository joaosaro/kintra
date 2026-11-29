import { data, redirect } from "react-router";

import { OwnershipReviewPage } from "~/features/ownership/components/ownership-review-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { isOwnershipReviewActionError } from "~/lib/ownership/action-errors";
import {
  handleOwnerAssignment,
  listUnownedOrganizations,
} from "~/lib/ownership/owner-assignment.server";
import { handleOwnershipReviewIntent } from "~/lib/ownership/ownership-review-actions.server";
import { listPendingOrganizationClaims } from "~/lib/ownership/ownership.server";
import { listPendingOrganizationRemovalRequests } from "~/lib/ownership/removal-requests.server";
import { listRepresentativesByEntry } from "~/lib/ownership/representatives.server";
import { getSiteUrl } from "~/lib/site-url.server";

import type { Route } from "./+types/review.ownership";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/ownership"),
  );
  const unownedQuery = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  const [claims, removalRequests, unowned] = await Promise.all([
    listPendingOrganizationClaims(supabase),
    listPendingOrganizationRemovalRequests(supabase),
    listUnownedOrganizations(supabase, unownedQuery),
  ]);

  const representatives = await listRepresentativesByEntry(
    supabase,
    [...new Set(claims.map((claim) => claim.organizationId))],
    { includeEmails: true },
  );

  return data({ claims, removalRequests, representatives, unowned, unownedQuery }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/ownership"),
  );
  const formData = await request.formData();

  if (formData.get("intent") === "assign_owner") {
    const ownerAssignment = await handleOwnerAssignment({
      formData,
      siteUrl: getSiteUrl(request),
      supabase,
    });

    return data({ ownerAssignment }, { headers, status: ownerAssignment.error ? 400 : 200 });
  }

  const error = await handleOwnershipReviewIntent(supabase, formData, getSiteUrl(request));

  if (error) {
    return data({ error }, { headers, status: 400 });
  }

  return redirect(localizePath(locale, "/review/ownership"), { headers });
}

export default function OwnershipReview({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <OwnershipReviewPage
      actionError={
        actionData && "error" in actionData && isOwnershipReviewActionError(actionData.error)
          ? actionData.error
          : null
      }
      claims={loaderData.claims}
      ownerAssignment={
        actionData && "ownerAssignment" in actionData ? actionData.ownerAssignment : null
      }
      removalRequests={loaderData.removalRequests}
      representatives={loaderData.representatives}
      unowned={loaderData.unowned}
      unownedQuery={loaderData.unownedQuery}
    />
  );
}
