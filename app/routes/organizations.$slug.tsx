import { data } from "react-router";

import { OrganizationProfile } from "~/features/organizations/components/organization-profile";
import { isCurator } from "~/lib/auth/require-curator.server";
import { normalizeLocale, translate } from "~/lib/i18n";
import {
  getOrganizationBySlug,
  updateOrganizationProfileContent,
} from "~/lib/organizations/organizations";
import { publicPositionStatuses } from "~/lib/organizations/types";
import {
  isOrganizationSaved,
  saveOrganization,
  unsaveOrganization,
} from "~/lib/saved/saved.server";
import {
  getApprovedOrganizationBySlug,
  updateCuratorOrganization,
  updateOwnedOrganization,
} from "~/lib/submissions/submissions.server";
import { submissionFormFromFormData } from "~/lib/submissions/validation";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/organizations.$slug";
import type { OrganizationDetail, PublicPositionStatus } from "~/lib/organizations/types";
import type { SubmissionRecord } from "~/lib/submissions/types";

const profileTextareaMaxLength = 1000;

function fieldValue(formData: FormData, name: string) {
  return String(formData.get(name) ?? "")
    .trim()
    .slice(0, profileTextareaMaxLength);
}

function parseActivities(formData: FormData): OrganizationDetail["activities"] {
  const text = fieldValue(formData, "activitiesText");

  return text
    ? [
        {
          dateLabel: "",
          description: text,
          id: "activities-text",
          imageTone: "brunch",
          timeLabel: "",
          title: "",
        },
      ]
    : [];
}

function parseSupportOptions(formData: FormData): OrganizationDetail["supportOptions"] {
  const text = fieldValue(formData, "supportText");

  return text
    ? [
        {
          category: "other",
          description: text,
          id: "support-text",
          title: "",
        },
      ]
    : [];
}

function submissionFormDataWithUpdates(submission: SubmissionRecord, formData: FormData) {
  const merged = new FormData();
  const appendValue = (name: string, value: string | number | null | undefined) => {
    merged.set(name, value == null ? "" : String(value));
  };

  appendValue("name", submission.name);
  appendValue("namePt", submission.namePt);
  appendValue("nameEn", submission.nameEn);
  appendValue("description", submission.description);
  appendValue("descriptionPt", submission.descriptionPt);
  appendValue("descriptionEn", submission.descriptionEn);
  appendValue("entranceCriteria", submission.entranceCriteria);
  appendValue("entranceCriteriaPt", submission.entranceCriteriaPt);
  appendValue("entranceCriteriaEn", submission.entranceCriteriaEn);
  appendValue("city", submission.city);
  appendValue("neighborhood", submission.neighborhood);
  appendValue("address", submission.address);
  appendValue("latitude", submission.latitude);
  appendValue("longitude", submission.longitude);
  appendValue("locationVisibility", submission.locationVisibility);
  appendValue("organizationLegalForm", submission.organizationLegalForm);
  appendValue("organizationType", submission.organizationType);
  appendValue("contactEmail", submission.contactEmail);
  appendValue("websiteUrl", submission.websiteUrl);
  appendValue("submitterRelationship", submission.submitterRelationship);
  appendValue("sourceUrl", submission.sourceUrl);
  appendValue("supportingNote", submission.supportingNote);

  if (submission.category) {
    merged.append("categories", submission.category);
  }

  for (const category of submission.categories) {
    merged.append("categories", category);
  }

  for (const key of [
    "name",
    "namePt",
    "nameEn",
    "description",
    "descriptionPt",
    "descriptionEn",
    "entranceCriteria",
    "entranceCriteriaPt",
    "entranceCriteriaEn",
    "city",
    "neighborhood",
    "address",
    "latitude",
    "longitude",
    "locationVisibility",
    "organizationLegalForm",
    "organizationType",
    "contactEmail",
    "websiteUrl",
    "submitterRelationship",
    "sourceUrl",
    "supportingNote",
  ]) {
    if (formData.has(key)) {
      merged.set(key, String(formData.get(key) ?? ""));
    }
  }

  if (formData.has("categories")) {
    merged.delete("categories");
    for (const category of formData.getAll("categories").map(String)) {
      merged.append("categories", category);
    }
  }

  if (formData.has("categoriesAdditional")) {
    for (const category of String(formData.get("categoriesAdditional") ?? "")
      .split(",")
      .map((category) => category.trim())
      .filter(Boolean)) {
      merged.append("categories", category);
    }
  }

  return merged;
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const [organization, curatorAccess] = await Promise.all([
    getOrganizationBySlug(supabase, params.slug, locale),
    isCurator(supabase),
  ]);

  if (!organization) {
    throw new Response("Organization not found", { headers, status: 404 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const savedState = user ? await isOrganizationSaved(supabase, user.id, organization.id) : false;

  return data(
    {
      isCurator: curatorAccess,
      isSaved: savedState,
      isAuthenticated: user !== null,
      isOwner: user?.id === organization.ownerUserId,
      locale,
      organization,
    },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return data({ error: "unauthenticated", isSaved: false }, { headers, status: 401 });
  }

  const formData = await request.formData();
  const intent = formData.get("intent");
  const organization = await getOrganizationBySlug(supabase, params.slug, locale);

  if (!organization) {
    throw new Response("Not found", { headers, status: 404 });
  }

  if (intent === "save") {
    await saveOrganization(supabase, user.id, organization.id);

    return data({ isSaved: true }, { headers });
  }

  if (intent === "unsave") {
    await unsaveOrganization(supabase, user.id, organization.id);

    return data({ isSaved: false }, { headers });
  }

  if (typeof intent === "string" && intent.startsWith("edit:")) {
    const curatorAccess = await isCurator(supabase);
    const submission = await getApprovedOrganizationBySlug(supabase, params.slug);

    if (!submission) {
      throw new Response("Not found", { headers, status: 404 });
    }

    const ownerAccess = submission.ownerUserId === user.id;

    if (!curatorAccess && !ownerAccess) {
      return data({ error: "forbidden" }, { headers, status: 403 });
    }

    if (intent === "edit:public-position" && !curatorAccess) {
      return data({ error: "forbidden" }, { headers, status: 403 });
    }

    if (intent === "edit:activities") {
      const updated = await updateOrganizationProfileContent(supabase, submission.id, {
        activities: parseActivities(formData),
      });

      return updated
        ? data({ ok: true }, { headers })
        : data({ error: "not_found" }, { headers, status: 404 });
    }

    if (intent === "edit:support") {
      const updated = await updateOrganizationProfileContent(supabase, submission.id, {
        quote: null,
        supportOptions: parseSupportOptions(formData),
      });

      return updated
        ? data({ ok: true }, { headers })
        : data({ error: "not_found" }, { headers, status: 404 });
    }

    const values = submissionFormFromFormData(submissionFormDataWithUpdates(submission, formData));
    const rawStatus = String(
      formData.get("publicPositionStatus") ?? submission.publicPositionStatus,
    );
    const publicPositionStatus: PublicPositionStatus = publicPositionStatuses.includes(
      rawStatus as PublicPositionStatus,
    )
      ? (rawStatus as PublicPositionStatus)
      : submission.publicPositionStatus;
    const publicPositionTextPt = formData.has("publicPositionTextPt")
      ? String(formData.get("publicPositionTextPt") ?? "").trim() || null
      : submission.publicPositionTextPt;
    const publicPositionTextEn = formData.has("publicPositionTextEn")
      ? String(formData.get("publicPositionTextEn") ?? "").trim() || null
      : submission.publicPositionTextEn;

    const updated = curatorAccess
      ? await updateCuratorOrganization(
          supabase,
          submission.id,
          values,
          submission.slug,
          submission.acronym,
          publicPositionStatus,
          publicPositionTextPt,
          publicPositionTextEn,
        )
      : await updateOwnedOrganization(supabase, submission.id, values);

    if (!updated) {
      return data({ error: "not_found" }, { headers, status: 404 });
    }

    return data({ ok: true }, { headers });
  }

  throw new Response("Bad request", { headers, status: 400 });
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    {
      title: loaderData
        ? `${loaderData.organization.name} - Kintra`
        : translate(locale, "Organization - Kintra"),
    },
    {
      name: "description",
      content:
        loaderData?.organization.description ?? translate(locale, "Local organization on Kintra."),
    },
  ];
}

export default function OrganizationRoute({ loaderData }: Route.ComponentProps) {
  return (
    <OrganizationProfile
      isAuthenticated={loaderData.isAuthenticated}
      isCurator={loaderData.isCurator}
      isOwner={loaderData.isOwner}
      isSaved={loaderData.isSaved}
      organization={loaderData.organization}
    />
  );
}
