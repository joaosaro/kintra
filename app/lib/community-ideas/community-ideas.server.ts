import { redirect } from "react-router";

import { listCategoryKeys } from "~/lib/categories/categories.server";
import { localizePath } from "~/lib/i18n";
import { listLocationCityOptions } from "~/lib/locations/location-taxonomy.server";
import { notifyCommunityIdeaCreated } from "~/lib/notifications/admin-notifications.server";
import { slugify } from "~/lib/utils/slugify";

import {
  hasCommunityIdeaAgeConfirmation,
  isCommunityIdeaParticipationType,
  isCommunityIdeaStatus,
  isCommunityIdeaType,
  parseCommunityIdeaForm,
  parseCommunityIdeaJoinForm,
} from "./validation";

import type {
  CommunityIdeaDetail,
  CommunityIdeaFilters,
  CommunityIdeaFormValues,
  CommunityIdeaJoinValues,
  CommunityIdeaMember,
  CommunityIdeaMemberVisibility,
  CommunityIdeaModerationDecision,
  CommunityIdeaOrganizerVisibility,
  CommunityIdeaParticipationType,
  CommunityIdeaReply,
  CommunityIdeaStatus,
  CommunityIdeaSummary,
  CommunityIdeaUpdate,
} from "./types";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { SupportedLocale } from "~/lib/i18n";
import type { CategoryKey, OrganizationType } from "~/lib/organizations/types";

type DatabaseRow = Record<string, unknown>;

const ideaFields = `
  id,
  slug,
  title,
  summary,
  description,
  idea_type,
  category,
  city,
  neighborhood,
  status,
  participation_needs,
  created_by,
  creator_display_name,
  organizer_visibility,
  update_count,
  created_at,
  updated_at
`;

function isMissingCommunityIdeasTable(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    (error.message.includes("community_ideas") ||
      error.message.includes("community_idea_members") ||
      error.message.includes("does not exist"))
  );
}

function isDuplicateSlug(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

function getCategory(value: unknown): CategoryKey {
  return typeof value === "string" && value ? value : "other";
}

function getParticipationNeeds(value: unknown): CommunityIdeaParticipationType[] {
  return Array.isArray(value) ? value.map(String).filter(isCommunityIdeaParticipationType) : [];
}

function getStatus(value: unknown): CommunityIdeaStatus {
  return typeof value === "string" && isCommunityIdeaStatus(value) ? value : "pending_review";
}

function getIdeaType(value: unknown): OrganizationType {
  return typeof value === "string" && isCommunityIdeaType(value) ? value : "initiative";
}

function getMemberVisibility(value: unknown): CommunityIdeaMemberVisibility {
  return value === "members" ? value : "private";
}

function getOrganizerVisibility(value: unknown): CommunityIdeaOrganizerVisibility {
  return value === "public" || value === "members" ? value : "members";
}

function mapIdeaSummary(row: DatabaseRow, memberCount: number): CommunityIdeaSummary {
  return {
    category: getCategory(row.category),
    city: String(row.city ?? ""),
    createdAt: String(row.created_at),
    // Organizers who chose "members" are named only to people who joined, which
    // the idea detail resolves per viewer. Lists never name them.
    creatorDisplayName:
      getOrganizerVisibility(row.organizer_visibility) === "public"
        ? String(row.creator_display_name ?? "Kintrae Community")
        : "",
    ideaType: getIdeaType(row.idea_type),
    id: String(row.id),
    memberCount,
    neighborhood: String(row.neighborhood ?? ""),
    participationNeeds: getParticipationNeeds(row.participation_needs),
    slug: String(row.slug),
    status: getStatus(row.status),
    summary: String(row.summary ?? ""),
    title: String(row.title ?? ""),
    updateCount: Number(row.update_count ?? 0),
    updatedAt: String(row.updated_at),
  };
}

// Joined counts come from membership rows; the RPC returns numbers only, so
// visitors who cannot read memberships still see how many people joined.
async function mapIdeaSummaries(supabase: SupabaseClient, rows: DatabaseRow[]) {
  const ids = [...new Set(rows.map((row) => String(row.id)))];
  const counts = new Map<string, number>();

  if (ids.length > 0) {
    const { data, error } = await supabase.rpc("community_idea_member_counts", { idea_ids: ids });

    if (error) {
      throw error;
    }

    for (const row of (data ?? []) as DatabaseRow[]) {
      counts.set(String(row.idea_id), Number(row.member_count ?? 0));
    }
  }

  return rows.map((row) => mapIdeaSummary(row, counts.get(String(row.id)) ?? 0));
}

function mapMember(row: DatabaseRow, avatarUrl: string | null = null): CommunityIdeaMember {
  return {
    avatarUrl,
    createdAt: String(row.created_at),
    displayName: String(row.display_name ?? "Member"),
    id: String(row.id),
    introNote: row.intro_note ? String(row.intro_note) : null,
    participationType: isCommunityIdeaParticipationType(String(row.participation_type))
      ? (String(row.participation_type) as CommunityIdeaParticipationType)
      : "attend",
    visibility: getMemberVisibility(row.visibility),
  };
}

function mapUpdate(row: DatabaseRow): CommunityIdeaUpdate {
  return {
    authorDisplayName: String(row.author_display_name ?? "Organizer"),
    body: String(row.body ?? ""),
    createdAt: String(row.created_at),
    id: String(row.id),
  };
}

function mapReply(row: DatabaseRow): CommunityIdeaReply {
  return {
    authorDisplayName: String(row.author_display_name ?? "Member"),
    body: String(row.body ?? ""),
    createdAt: String(row.created_at),
    id: String(row.id),
  };
}

function mapModerationDecision(row: DatabaseRow): CommunityIdeaModerationDecision {
  return {
    automationUsed: row.automation_used === true,
    createdAt: String(row.created_at),
    factualBasis: String(row.factual_basis),
    outcome: row.outcome === "restricted" ? "restricted" : "approved",
    outcomeSummary: String(row.outcome_summary),
    policyOrLegalGround: String(row.policy_or_legal_ground),
    redressInformation: row.redress_information ? String(row.redress_information) : null,
    restrictionDuration: row.restriction_duration ? String(row.restriction_duration) : null,
    restrictionScope: row.restriction_scope ? String(row.restriction_scope) : null,
  };
}

function getDisplayName(user: User) {
  const metadata = user.user_metadata;
  const name = metadata.full_name ?? metadata.name;

  return typeof name === "string" && name.trim()
    ? name.trim().slice(0, 120)
    : (user.email ?? "Member");
}

function getIdeaPath(locale: SupportedLocale, slug: string, search?: Record<string, string>) {
  const path = localizePath(locale, `/ideas/${slug}`);
  const params = new URLSearchParams(search);
  const suffix = params.size > 0 ? `?${params.toString()}` : "";

  return `${path}${suffix}`;
}

function buildSlug(title: string, attempt: number) {
  const base = slugify(title) || "community-idea";

  return attempt === 0 ? base : `${base}-${crypto.randomUUID().slice(0, 8)}`;
}

function filterIdeas(ideas: CommunityIdeaSummary[], filters: CommunityIdeaFilters) {
  const query = filters.query.trim().toLowerCase();

  return ideas.filter((idea) => {
    const matchesQuery =
      !query ||
      idea.title.toLowerCase().includes(query) ||
      idea.summary.toLowerCase().includes(query) ||
      idea.city.toLowerCase().includes(query) ||
      idea.neighborhood.toLowerCase().includes(query);
    const matchesCategory = filters.category === "all" || idea.category === filters.category;
    const matchesIdeaType = filters.ideaType === "all" || idea.ideaType === filters.ideaType;
    const matchesStatus = filters.status === "all" || idea.status === filters.status;

    return matchesQuery && matchesCategory && matchesIdeaType && matchesStatus;
  });
}

/** `categoryKeys` are the managed categories; unknown or deleted keys fall back to "all". */
export function parseCommunityIdeaFilters(
  request: Request,
  categoryKeys: ReadonlySet<CategoryKey>,
): CommunityIdeaFilters {
  const searchParams = new URL(request.url).searchParams;
  const category = searchParams.get("category") ?? "all";
  const ideaType = searchParams.get("type") ?? "all";
  const status = searchParams.get("status") ?? "all";

  return {
    category: categoryKeys.has(category) ? (category as CommunityIdeaFilters["category"]) : "all",
    ideaType:
      ideaType === "all" || isCommunityIdeaType(ideaType)
        ? (ideaType as CommunityIdeaFilters["ideaType"])
        : "all",
    query: searchParams.get("q")?.trim() ?? "",
    status:
      status === "all" || isCommunityIdeaStatus(status)
        ? (status as CommunityIdeaFilters["status"])
        : "all",
  };
}

export async function listCommunityIdeas(supabase: SupabaseClient, filters: CommunityIdeaFilters) {
  const { data, error } = await supabase
    .from("community_ideas")
    .select(ideaFields)
    .in("status", ["open", "launched", "paused"])
    .order("updated_at", { ascending: false });

  if (error) {
    if (isMissingCommunityIdeasTable(error)) {
      return [];
    }

    throw error;
  }

  return filterIdeas(await mapIdeaSummaries(supabase, (data ?? []) as DatabaseRow[]), filters);
}

export async function listMyCommunityIdeas(supabase: SupabaseClient, userId: string) {
  const [{ data: owned, error: ownedError }, { data: joined, error: joinedError }] =
    await Promise.all([
      supabase
        .from("community_ideas")
        .select(ideaFields)
        .eq("created_by", userId)
        .order("updated_at", { ascending: false }),
      supabase
        .from("community_idea_members")
        .select(`community_ideas(${ideaFields})`)
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
    ]);

  if (ownedError || joinedError) {
    if (isMissingCommunityIdeasTable(ownedError ?? joinedError)) {
      return { joined: [], owned: [] };
    }

    throw ownedError ?? joinedError;
  }

  const joinedRows = (joined ?? [])
    .flatMap((row) => {
      const idea = (row as DatabaseRow).community_ideas;

      return idea && typeof idea === "object" ? [idea as DatabaseRow] : [];
    })
    .filter(
      (idea, index, ideas) => ideas.findIndex((candidate) => candidate.id === idea.id) === index,
    );
  const ownedRows = (owned ?? []) as DatabaseRow[];
  const summaries = await mapIdeaSummaries(supabase, [...joinedRows, ...ownedRows]);

  return {
    joined: summaries.slice(0, joinedRows.length),
    owned: summaries.slice(joinedRows.length),
  };
}

export async function listPendingCommunityIdeas(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("community_ideas")
    .select(ideaFields)
    .eq("status", "pending_review")
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingCommunityIdeasTable(error)) {
      return [];
    }

    throw error;
  }

  const rows = (data ?? []) as DatabaseRow[];
  const summaries = await mapIdeaSummaries(supabase, rows);

  return summaries.map((summary, index) => ({
    ...summary,
    createdBy: String(rows[index].created_by),
  }));
}

async function getMemberAvatars(supabase: SupabaseClient, userIds: string[]) {
  const avatars = new Map<string, string>();

  if (userIds.length === 0) {
    return avatars;
  }

  const { data } = await supabase.from("profiles").select("id, avatar_url").in("id", userIds);

  for (const profile of data ?? []) {
    const avatarUrl = String(profile.avatar_url ?? "").trim();

    if (avatarUrl) {
      avatars.set(String(profile.id), avatarUrl);
    }
  }

  return avatars;
}

export async function getCommunityIdeaDetail(
  supabase: SupabaseClient,
  slug: string,
  userId?: string | null,
) {
  const { data, error } = await supabase
    .from("community_ideas")
    .select(ideaFields)
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    if (isMissingCommunityIdeasTable(error)) {
      return null;
    }

    throw error;
  }

  if (!data) {
    return null;
  }

  const [idea] = await mapIdeaSummaries(supabase, [data as DatabaseRow]);
  const detailBase = data as DatabaseRow;
  const [
    { data: members },
    { data: updates },
    { data: replies },
    membershipResult,
    moderationDecisionResult,
  ] = await Promise.all([
    // RLS returns "members" rows only to fellow participants of this idea.
    userId
      ? supabase
          .from("community_idea_members")
          .select(
            "id, user_id, display_name, participation_type, intro_note, visibility, created_at",
          )
          .eq("idea_id", idea.id)
          .eq("visibility", "members")
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: null }),
    supabase
      .from("community_idea_updates")
      .select("id, body, author_display_name, created_at")
      .eq("idea_id", idea.id)
      .eq("is_hidden", false)
      .order("created_at", { ascending: false }),
    supabase
      .from("community_idea_replies")
      .select("id, body, author_display_name, created_at")
      .eq("idea_id", idea.id)
      .eq("is_hidden", false)
      .order("created_at", { ascending: true }),
    userId
      ? supabase
          .from("community_idea_members")
          .select("id, display_name, participation_type, intro_note, visibility, created_at")
          .eq("idea_id", idea.id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    userId
      ? supabase
          .from("content_moderation_decisions")
          .select(
            "outcome, factual_basis, policy_or_legal_ground, restriction_scope, restriction_duration, automation_used, redress_information, outcome_summary, created_at",
          )
          .eq("content_type", "community_idea")
          .eq("content_id", idea.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const memberRows = (members ?? []) as DatabaseRow[];
  const avatarsByUserId = await getMemberAvatars(
    supabase,
    memberRows.map((row) => String(row.user_id)),
  );
  const visibleMembers = memberRows.map((row) =>
    mapMember(row, avatarsByUserId.get(String(row.user_id)) ?? null),
  );
  const createdBy = String(detailBase.created_by ?? "");
  const organizerVisibility = getOrganizerVisibility(detailBase.organizer_visibility);
  // "members" organizer visibility keeps the organizer's name to people who
  // joined; everyone else gets an empty name and the UI shows a neutral label.
  const canSeeOrganizer =
    organizerVisibility === "public" ||
    Boolean(membershipResult.data) ||
    (Boolean(userId) && createdBy === userId);

  return {
    ...idea,
    createdBy,
    creatorDisplayName: canSeeOrganizer ? String(detailBase.creator_display_name ?? "") : "",
    description: String(detailBase.description ?? ""),
    hiddenMemberCount: Math.max(idea.memberCount - visibleMembers.length, 0),
    members: visibleMembers,
    moderationDecision: moderationDecisionResult.data
      ? mapModerationDecision(moderationDecisionResult.data as DatabaseRow)
      : null,
    organizerVisibility,
    replies: (replies ?? []).map((row) => mapReply(row as DatabaseRow)),
    updates: (updates ?? []).map((row) => {
      const update = mapUpdate(row as DatabaseRow);

      return canSeeOrganizer ? update : { ...update, authorDisplayName: "" };
    }),
    viewerMembership: membershipResult.data
      ? mapMember(membershipResult.data as DatabaseRow)
      : null,
  } satisfies CommunityIdeaDetail;
}

export async function createCommunityIdea({
  formData,
  headers,
  locale,
  supabase,
  user,
}: {
  formData: FormData;
  headers: Headers;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  user: User;
}) {
  const [locationOptions, categoryKeys] = await Promise.all([
    listLocationCityOptions(supabase),
    listCategoryKeys(supabase),
  ]);
  const parsed = parseCommunityIdeaForm(formData, locationOptions, categoryKeys);

  if (Object.keys(parsed.errors).length > 0) {
    return { errors: parsed.errors, values: parsed.values };
  }

  const displayName = getDisplayName(user);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const payload = toIdeaPayload(parsed.values, {
      displayName,
      slug: buildSlug(parsed.values.title, attempt),
      userId: user.id,
    });
    const { data, error } = await supabase
      .from("community_ideas")
      .insert(payload)
      .select("id, slug")
      .single();

    if (!error && data) {
      const { error: organizerError } = await supabase.from("community_idea_members").insert({
        display_name: displayName,
        idea_id: String(data.id),
        participation_type: "organize",
        public_posting_age_confirmed_at: new Date().toISOString(),
        user_id: user.id,
        visibility: "members",
      });

      if (organizerError) {
        await supabase.from("community_ideas").delete().eq("id", String(data.id));

        return {
          errors: { form: "Could not start this community idea. Please try again." },
          values: parsed.values,
        };
      }

      await notifyCommunityIdeaCreated({
        category: parsed.values.category,
        city: parsed.values.city,
        creatorEmail: user.email,
        creatorName: displayName,
        ideaType: parsed.values.ideaType,
        neighborhood: parsed.values.neighborhood,
        slug: String(data.slug),
        summary: parsed.values.summary,
        title: parsed.values.title,
      });

      throw redirect(getIdeaPath(locale, String(data.slug), { notice: "submitted" }), { headers });
    }

    if (!isDuplicateSlug(error)) {
      return {
        errors: { form: "Could not start this community idea. Please try again." },
        values: parsed.values,
      };
    }
  }

  return {
    errors: { form: "Could not create a unique idea link. Please try again." },
    values: parsed.values,
  };
}

function toIdeaPayload(
  values: CommunityIdeaFormValues,
  context: { displayName: string; slug: string; userId: string },
) {
  return {
    category: values.category,
    city: values.city,
    created_by: context.userId,
    creator_display_name: context.displayName,
    description: values.description,
    idea_type: values.ideaType,
    neighborhood: values.neighborhood || null,
    organizer_visibility: values.organizerVisibility,
    participation_needs: values.participationNeeds,
    public_posting_age_confirmed_at: new Date().toISOString(),
    slug: context.slug,
    status: "open",
    summary: values.summary,
    title: values.title,
  };
}

export async function updateCommunityIdea({
  formData,
  headers,
  idea,
  locale,
  supabase,
}: {
  formData: FormData;
  headers: Headers;
  idea: CommunityIdeaDetail;
  locale: SupportedLocale;
  supabase: SupabaseClient;
}) {
  const [locationOptions, categoryKeys] = await Promise.all([
    listLocationCityOptions(supabase),
    listCategoryKeys(supabase),
  ]);
  const parsed = parseCommunityIdeaForm(formData, locationOptions, categoryKeys);

  if (Object.keys(parsed.errors).length > 0) {
    return { errors: parsed.errors, values: parsed.values };
  }

  const { error } = await supabase
    .from("community_ideas")
    .update({
      category: parsed.values.category,
      city: parsed.values.city,
      description: parsed.values.description,
      idea_type: parsed.values.ideaType,
      neighborhood: parsed.values.neighborhood || null,
      organizer_visibility: parsed.values.organizerVisibility,
      participation_needs: parsed.values.participationNeeds,
      public_posting_age_confirmed_at: new Date().toISOString(),
      summary: parsed.values.summary,
      title: parsed.values.title,
    })
    .eq("id", idea.id);

  if (error) {
    return {
      errors: { form: "Could not save this community idea. Please try again." },
      values: parsed.values,
    };
  }

  throw redirect(getIdeaPath(locale, idea.slug, { notice: "updated" }), { headers });
}

export async function joinCommunityIdea({
  formData,
  headers,
  idea,
  locale,
  supabase,
  user,
}: {
  formData: FormData;
  headers: Headers;
  idea: CommunityIdeaDetail;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  user: User;
}) {
  const parsed = parseCommunityIdeaJoinForm(formData);

  if (Object.keys(parsed.errors).length > 0) {
    throw redirect(getIdeaPath(locale, idea.slug, { error: "age-confirmation-required" }), {
      headers,
    });
  }

  const payload = toJoinPayload(parsed.values, {
    displayName: getDisplayName(user),
    ideaId: idea.id,
    userId: user.id,
  });
  const { error } = await supabase
    .from("community_idea_members")
    .upsert(payload, { onConflict: "idea_id,user_id" });

  if (error) {
    throw redirect(getIdeaPath(locale, idea.slug, { error: "join-failed" }), { headers });
  }

  throw redirect(getIdeaPath(locale, idea.slug, { notice: "joined" }), { headers });
}

function toJoinPayload(
  values: CommunityIdeaJoinValues,
  context: { displayName: string; ideaId: string; userId: string },
) {
  return {
    display_name: context.displayName,
    idea_id: context.ideaId,
    intro_note: values.introNote || null,
    participation_type: values.participationType,
    public_posting_age_confirmed_at: new Date().toISOString(),
    user_id: context.userId,
    visibility: values.visibility,
  };
}

export async function setCommunityIdeaMemberVisibility({
  formData,
  headers,
  idea,
  locale,
  supabase,
  userId,
}: {
  formData: FormData;
  headers: Headers;
  idea: CommunityIdeaDetail;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  userId: string;
}) {
  const visibility = getMemberVisibility(formData.get("visibility"));

  await supabase
    .from("community_idea_members")
    .update({ visibility })
    .eq("idea_id", idea.id)
    .eq("user_id", userId);

  throw redirect(getIdeaPath(locale, idea.slug), { headers });
}

export async function leaveCommunityIdea({
  headers,
  idea,
  locale,
  supabase,
  userId,
}: {
  headers: Headers;
  idea: CommunityIdeaDetail;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  userId: string;
}) {
  if (idea.createdBy === userId) {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  await supabase
    .from("community_idea_members")
    .delete()
    .eq("idea_id", idea.id)
    .eq("user_id", userId);

  throw redirect(getIdeaPath(locale, idea.slug, { notice: "left" }), { headers });
}

export async function deleteCommunityIdea({
  headers,
  idea,
  locale,
  supabase,
  userId,
}: {
  headers: Headers;
  idea: CommunityIdeaDetail;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  userId: string;
}) {
  if (idea.createdBy !== userId) {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  const { error } = await supabase.from("community_ideas").delete().eq("id", idea.id);

  if (error) {
    throw error;
  }

  throw redirect(localizePath(locale, "/ideas"), { headers });
}

export async function addCommunityIdeaUpdate({
  formData,
  headers,
  idea,
  locale,
  supabase,
  user,
}: {
  formData: FormData;
  headers: Headers;
  idea: CommunityIdeaDetail;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  user: User;
}) {
  if (!hasCommunityIdeaAgeConfirmation(formData)) {
    throw redirect(getIdeaPath(locale, idea.slug, { error: "age-confirmation-required" }), {
      headers,
    });
  }

  const body = String(formData.get("body") ?? "");
  const trimmed = body.trim().slice(0, 1600);

  if (trimmed.length >= 5) {
    await supabase.from("community_idea_updates").insert({
      author_display_name: getDisplayName(user),
      author_id: user.id,
      body: trimmed,
      idea_id: idea.id,
      public_posting_age_confirmed_at: new Date().toISOString(),
    });
  }

  throw redirect(getIdeaPath(locale, idea.slug), { headers });
}

export async function addCommunityIdeaReply({
  formData,
  headers,
  idea,
  locale,
  supabase,
  user,
}: {
  formData: FormData;
  headers: Headers;
  idea: CommunityIdeaDetail;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  user: User;
}) {
  if (!hasCommunityIdeaAgeConfirmation(formData)) {
    throw redirect(getIdeaPath(locale, idea.slug, { error: "age-confirmation-required" }), {
      headers,
    });
  }

  const body = String(formData.get("body") ?? "");
  const trimmed = body.trim().slice(0, 1200);

  if (trimmed.length >= 5) {
    await supabase.from("community_idea_replies").insert({
      author_display_name: getDisplayName(user),
      author_id: user.id,
      body: trimmed,
      idea_id: idea.id,
      public_posting_age_confirmed_at: new Date().toISOString(),
    });
  }

  throw redirect(getIdeaPath(locale, idea.slug), { headers });
}

export async function reviewCommunityIdea({
  formData,
  headers,
  idea,
  locale,
  supabase,
  reviewer,
}: {
  formData: FormData;
  headers: Headers;
  idea: CommunityIdeaSummary & { createdBy: string };
  locale: SupportedLocale;
  supabase: SupabaseClient;
  reviewer: User;
}) {
  const intent = String(formData.get("intent") ?? "");
  const nextStatus = intent === "approve" ? "open" : intent === "reject" ? "rejected" : null;

  if (nextStatus) {
    const factualBasis = String(formData.get("factualBasis") ?? "").trim();
    const policyOrLegalGround = String(formData.get("policyOrLegalGround") ?? "").trim();
    const outcomeSummary = String(formData.get("outcomeSummary") ?? "").trim();

    if (factualBasis.length < 10 || policyOrLegalGround.length < 3 || outcomeSummary.length < 10) {
      throw new Response("A reasoned moderation decision is required.", {
        headers,
        status: 400,
      });
    }

    const { error: decisionError } = await supabase.from("content_moderation_decisions").insert({
      affected_user_id: idea.createdBy,
      automation_used: formData.get("automationUsed") === "1",
      content_id: idea.id,
      content_type: "community_idea",
      factual_basis: factualBasis,
      outcome: nextStatus === "rejected" ? "restricted" : "approved",
      outcome_summary: outcomeSummary,
      policy_or_legal_ground: policyOrLegalGround,
      redress_information: String(formData.get("redressInformation") ?? "").trim() || null,
      restriction_duration: String(formData.get("restrictionDuration") ?? "").trim() || null,
      restriction_scope: String(formData.get("restrictionScope") ?? "").trim() || null,
      reviewer_id: reviewer.id,
    });

    if (decisionError) {
      throw new Error("Unable to record the moderation decision.");
    }

    const { error: updateError } = await supabase
      .from("community_ideas")
      .update({ reviewed_at: new Date().toISOString(), status: nextStatus })
      .eq("id", idea.id);

    if (updateError) {
      throw new Error("Unable to update the community idea.");
    }
  }

  throw redirect(localizePath(locale, "/review/ideas"), { headers });
}
