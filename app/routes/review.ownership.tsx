import { data, redirect } from "react-router";

import { OwnershipReviewPage } from "~/features/ownership/components/ownership-review-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { isOwnershipReviewActionError } from "~/lib/ownership/action-errors";
import { handleOwnershipReviewIntent } from "~/lib/ownership/ownership-review-actions.server";
import { listPendingOrganizationClaims } from "~/lib/ownership/ownership.server";
import { listPendingOrganizationRemovalRequests } from "~/lib/ownership/removal-requests.server";
import { getSiteUrl } from "~/lib/site-url.server";

import type { Route } from "./+types/review.ownership";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/ownership"),
  );
  const [claims, removalRequests] = await Promise.all([
    listPendingOrganizationClaims(supabase),
    listPendingOrganizationRemovalRequests(supabase),
  ]);

  return data({ claims, removalRequests }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/ownership"),
  );
  const error = await handleOwnershipReviewIntent(
    supabase,
    await request.formData(),
    getSiteUrl(request),
  );

  if (error) {
    return data({ error }, { headers, status: 400 });
  }

  return redirect(localizePath(locale, "/review/ownership"), { headers });
}

export default function OwnershipReview({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <OwnershipReviewPage
      actionError={isOwnershipReviewActionError(actionData?.error) ? actionData.error : null}
      claims={loaderData.claims}
      removalRequests={loaderData.removalRequests}
    />
  );
}
