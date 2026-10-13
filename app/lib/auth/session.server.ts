import { resolveRequestLocale } from "~/lib/i18n";
import {
  countIncompleteManagedOrganizations,
  countPendingOrganizationClaims,
} from "~/lib/ownership/ownership.server";
import { countPendingOrganizationRemovalRequests } from "~/lib/ownership/removal-requests.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import { countNewTeamJoinRequests } from "~/lib/team/team-join.server";

import { isAppRole, toAuthUser } from "./user";

import type { AppRole, AuthUser } from "./user";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SupportedLocale } from "~/lib/i18n";

async function getUserRole(supabase: SupabaseClient, userId: string): Promise<AppRole> {
  const { data: roleRecord } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  return isAppRole(roleRecord?.role) ? roleRecord.role : "member";
}

async function getProfileLocale(supabase: SupabaseClient, userId: string) {
  const { data: profileRecord } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", userId)
    .maybeSingle();

  return profileRecord?.locale;
}

export async function loadRootAuthState(request: Request): Promise<{
  headers: Headers;
  incompleteOwnedProfileCount: number | null;
  locale: SupportedLocale;
  pendingOwnershipClaimCount: number | null;
  pendingReviewCount: number | null;
  pendingTeamJoinRequestCount: number | null;
  user: AuthUser | null;
}> {
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      headers,
      incompleteOwnedProfileCount: null,
      locale: await resolveRequestLocale(request),
      pendingOwnershipClaimCount: null,
      pendingReviewCount: null,
      pendingTeamJoinRequestCount: null,
      user: null,
    };
  }

  const [role, profileLocale, incompleteOwnedProfileCount] = await Promise.all([
    getUserRole(supabase, user.id),
    getProfileLocale(supabase, user.id),
    countIncompleteManagedOrganizations(supabase, user.id).catch((error) => {
      console.error("Unable to count incomplete owned profiles.", error);

      return null;
    }),
  ]);
  const locale = await resolveRequestLocale(request, {
    preferProfileLocale: true,
    profileLocale,
  });

  let pendingReviewCount: number | null = null;
  let pendingOwnershipClaimCount: number | null = null;
  let pendingTeamJoinRequestCount: number | null = null;

  if (role === "curator" || role === "admin") {
    const [{ count }, ownershipCount, removalCount] = await Promise.all([
      supabase
        .from("directory_entries")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending_review"),
      countPendingOrganizationClaims(supabase),
      countPendingOrganizationRemovalRequests(supabase),
    ]);
    pendingReviewCount = count ?? 0;
    pendingOwnershipClaimCount = ownershipCount + removalCount;
  }

  if (role === "admin") {
    pendingTeamJoinRequestCount = await countNewTeamJoinRequests(supabase);
  }

  return {
    headers,
    incompleteOwnedProfileCount,
    locale,
    pendingOwnershipClaimCount,
    pendingReviewCount,
    pendingTeamJoinRequestCount,
    user: toAuthUser(user, role, locale),
  };
}

export async function getAuthenticatedProfile(supabase: SupabaseClient, userId: string) {
  const [profileResult, role] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle(),
    getUserRole(supabase, userId),
  ]);

  if (profileResult.error || !profileResult.data) {
    throw new Error("Unable to load profile");
  }

  return {
    name: profileResult.data.display_name,
    role,
  };
}
