import { data, redirect } from "react-router";

import { ClaimOrganizationPage } from "~/features/ownership/components/claim-organization-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import { createOrganizationClaim } from "~/lib/ownership/ownership.server";

import type { Route } from "./+types/organizations.$slug.claim";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/organizations/${params.slug}/claim`);
  const { headers, supabase } = await requireUser(request, path);
  const organization = await getOrganizationBySlug(supabase, params.slug, locale);

  if (!organization) {
    throw new Response("Not found", { headers, status: 404 });
  }

  if (organization.ownerUserId) {
    return redirect(localizePath(locale, `/organizations/${params.slug}`), { headers });
  }

  return data({ organization }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/organizations/${params.slug}/claim`);
  const { headers, supabase, user } = await requireUser(request, path);
  const organization = await getOrganizationBySlug(supabase, params.slug, locale);

  if (!organization) {
    throw new Response("Not found", { headers, status: 404 });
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
  } catch {
    return data(
      {
        error: translate(
          locale,
          "This claim could not be submitted. You may already have an open claim.",
        ),
        organization,
      },
      { headers, status: 400 },
    );
  }

  return redirect(`${localizePath(locale, "/organizations")}?claimed=1`, { headers });
}

export default function ClaimOrganization({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <ClaimOrganizationPage
      error={actionData?.error}
      organization={actionData?.organization ?? loaderData.organization}
    />
  );
}
