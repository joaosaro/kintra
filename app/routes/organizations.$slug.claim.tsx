import { data, redirect } from "react-router";

import { ClaimOrganizationPage } from "~/features/ownership/components/claim-organization-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { toAuthUser } from "~/lib/auth/user";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { notifyOrganizationClaim } from "~/lib/notifications/admin-notifications.server";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import {
  createOrganizationClaim,
  isOrganizationOwner,
  OrganizationClaimSubmissionError,
} from "~/lib/ownership/ownership.server";

import type { Route } from "./+types/organizations.$slug.claim";

type TranslationKey = Parameters<typeof translate>[1];

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/organizations/${params.slug}/claim`);
  const { headers, supabase, user } = await requireUser(request, path);
  const organization = await getOrganizationBySlug(supabase, params.slug);

  if (!organization) {
    throw new Response("Not found", { headers, status: 404 });
  }

  if (organization.isUmbrella || (await isOrganizationOwner(supabase, user.id, organization.id))) {
    return redirect(localizePath(locale, `/organizations/${params.slug}`), { headers });
  }

  return data({ isChallenge: organization.hasVerifiedOwner, organization }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/organizations/${params.slug}/claim`);
  const { headers, supabase, user } = await requireUser(request, path);
  const organization = await getOrganizationBySlug(supabase, params.slug);

  if (!organization) {
    throw new Response("Not found", { headers, status: 404 });
  }

  if (organization.isUmbrella || (await isOrganizationOwner(supabase, user.id, organization.id))) {
    return redirect(localizePath(locale, `/organizations/${params.slug}`), { headers });
  }

  const formData = await request.formData();
  const relationship = String(formData.get("relationship") ?? "").trim();
  const organizationEmail = String(formData.get("organizationEmail") ?? "").trim();
  const roleTitle = String(formData.get("roleTitle") ?? "").trim() || null;
  const verificationNote = String(formData.get("verificationNote") ?? "").trim();

  if (!relationship || !organizationEmail.includes("@") || !verificationNote) {
    return data(
      {
        error: translate(locale, "Complete the required claim information."),
        organization,
      },
      { headers, status: 400 },
    );
  }

  try {
    await createOrganizationClaim(supabase, user.id, organization.id, {
      organizationEmail,
      relationship,
      roleTitle,
      verificationNote,
    });
    await notifyOrganizationClaim({
      claimantEmail: user.email,
      claimantName: toAuthUser(user).name,
      organizationEmail,
      organizationName: organization.name,
      organizationSlug: organization.slug,
      relationship,
      roleTitle,
    });
  } catch (error) {
    let message: TranslationKey = "This claim could not be submitted. Please try again.";

    if (error instanceof OrganizationClaimSubmissionError) {
      if (error.reason === "duplicate") {
        message = "This claim could not be submitted. You may already have an open claim.";
      } else if (error.reason === "not_claimable") {
        message = "This organization cannot be claimed right now.";
      } else if (error.reason === "unavailable") {
        message = "Ownership claims are temporarily unavailable.";
      }
    } else {
      console.error("Unexpected organization claim submission error.", error);
    }

    return data(
      {
        error: translate(locale, message),
        organization,
      },
      { headers, status: 400 },
    );
  }

  return redirect(`${localizePath(locale, "/profile/organizations")}?claimed=1`, { headers });
}

export default function ClaimOrganization({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <ClaimOrganizationPage
      error={actionData?.error}
      isChallenge={loaderData.isChallenge}
      organization={actionData?.organization ?? loaderData.organization}
    />
  );
}
