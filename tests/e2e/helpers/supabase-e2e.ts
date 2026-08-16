import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import WebSocket from "ws";

import type { BrowserContext } from "@playwright/test";
import type { WebSocketLikeConstructor } from "@supabase/supabase-js";

export const E2E_PASSWORD = "Kintrae-e2e-password-2026!";

type AppRole = "member" | "curator" | "admin";

type TestCookie = {
  name: string;
  value: string;
  options?: {
    domain?: string;
    expires?: Date | string | number;
    httpOnly?: boolean;
    maxAge?: number;
    path?: string;
    sameSite?: boolean | "lax" | "strict" | "none";
    secure?: boolean;
  };
};

function requireEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing ${name}.`);
  }

  return value;
}

export function getE2eBaseURL() {
  return process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:5173";
}

function getE2eCookieDomain() {
  return new URL(getE2eBaseURL()).hostname;
}

export function getAdminClient() {
  return createClient(requireEnv("VITE_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    realtime: {
      transport: WebSocket as WebSocketLikeConstructor,
    },
  });
}

export function uniqueE2eId(label: string) {
  return `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function e2eEmail(id: string, role: AppRole) {
  return `kintrae-${id}-${role}@example.com`;
}

export async function createE2eUser(
  admin: SupabaseClient,
  {
    email,
    name,
    role = "member",
  }: {
    email: string;
    name: string;
    role?: AppRole;
  },
) {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    password: E2E_PASSWORD,
    user_metadata: { name },
  });

  if (error || !data.user) {
    throw new Error(`Unable to create E2E user ${email}: ${error?.message ?? "unknown error"}`);
  }

  const userId = data.user.id;
  const { error: profileError } = await admin.from("profiles").upsert({
    display_name: name,
    id: userId,
    locale: "en",
  });

  if (profileError) {
    throw new Error(`Unable to seed E2E profile: ${profileError.message}`);
  }

  const { error: roleError } = await admin.from("user_roles").upsert({
    role,
    user_id: userId,
  });

  if (roleError) {
    throw new Error(`Unable to seed E2E role: ${roleError.message}`);
  }

  return { email, id: userId, name, role };
}

export async function deleteE2eUser(admin: SupabaseClient, userId: string | undefined) {
  if (!userId) {
    return;
  }

  const { error: auditDeleteError } = await admin
    .from("role_change_audit")
    .delete()
    .or(`target_user_id.eq.${userId},changed_by_user_id.eq.${userId}`);

  if (auditDeleteError) {
    throw new Error(`Unable to clean E2E role audit rows: ${auditDeleteError.message}`);
  }

  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error && !error.message.toLowerCase().includes("not found")) {
    throw new Error(`Unable to delete E2E user ${userId}: ${error.message}`);
  }
}

export async function signInE2eUser(context: BrowserContext, email: string) {
  const cookiesToSet: TestCookie[] = [];
  const supabase = createServerClient(
    requireEnv("VITE_SUPABASE_URL"),
    requireEnv("VITE_SUPABASE_PUBLISHABLE_KEY"),
    {
      realtime: {
        transport: WebSocket as WebSocketLikeConstructor,
      },
      cookies: {
        getAll() {
          return cookiesToSet.map(({ name, value }) => ({ name, value }));
        },
        setAll(nextCookies) {
          cookiesToSet.push(...nextCookies);
        },
      },
    },
  );

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: E2E_PASSWORD,
  });

  if (error) {
    throw new Error(`Unable to sign in E2E user ${email}: ${error.message}`);
  }

  await context.addCookies(
    cookiesToSet.map(({ name, value, options }) => {
      const expires =
        typeof options?.expires === "number"
          ? options.expires
          : options?.expires
            ? Math.floor(new Date(options.expires).getTime() / 1000)
            : undefined;
      const sameSite =
        options?.sameSite === "strict"
          ? "Strict"
          : options?.sameSite === "none"
            ? "None"
            : options?.sameSite === false
              ? undefined
              : "Lax";
      const path = options?.path && options.path.length > 0 ? options.path : "/";

      return {
        domain: getE2eCookieDomain(),
        ...(expires ? { expires } : {}),
        ...(options?.httpOnly !== undefined ? { httpOnly: options.httpOnly } : {}),
        ...(sameSite ? { sameSite } : {}),
        ...(options?.secure !== undefined ? { secure: options.secure } : {}),
        name,
        path,
        value,
      };
    }),
  );
}

export async function seedApprovedOrganization(
  admin: SupabaseClient,
  {
    name,
    organizationType = "space",
    ownerUserId = null,
    slug,
    visibility = "exact",
  }: {
    name: string;
    organizationType?: "space" | "initiative";
    ownerUserId?: string | null;
    slug: string;
    visibility?: "exact" | "approximate" | "neighborhood_only";
  },
) {
  const { data, error } = await admin
    .from("organizations")
    .insert({
      address: visibility === "neighborhood_only" ? "" : "Rua E2E 10",
      categories: ["E2E", "Community"],
      city: "Lisbon",
      contact_email: "hello@example.com",
      description: `${name} is an end-to-end fixture used for Kintrae critical path coverage.`,
      email: "hello@example.com",
      latitude: visibility === "neighborhood_only" ? null : 38.7223,
      location_visibility: visibility,
      longitude: visibility === "neighborhood_only" ? null : -9.1393,
      name,
      neighborhood: "Arroios",
      organization_legal_form: "association",
      organization_type: organizationType,
      owner_user_id: ownerUserId,
      phone: "+351 910 000 000",
      postal_code: visibility === "neighborhood_only" ? "" : "1000-001 Lisbon",
      primary_category: "other",
      short_description: `${name} public listing.`,
      slug,
      status: "approved",
      tags: ["E2E"],
      website_url: "https://example.com",
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    throw new Error(`Unable to seed approved organization: ${error?.message ?? "unknown error"}`);
  }

  return data as { id: string; slug: string };
}

export async function seedPendingSubmission(
  admin: SupabaseClient,
  {
    name,
    slug = null,
    submitterId,
  }: {
    name: string;
    slug?: string | null;
    submitterId: string;
  },
) {
  const { data, error } = await admin
    .from("organizations")
    .insert({
      address: "Rua Pending 20",
      categories: ["E2E"],
      city: "Lisbon",
      contact_email: "pending@example.com",
      description: `${name} is pending review.`,
      latitude: 38.72,
      location_visibility: "exact",
      longitude: -9.14,
      name,
      neighborhood: "Arroios",
      organization_legal_form: "association",
      organization_type: "space",
      primary_category: "other",
      short_description: `${name} pending listing.`,
      slug,
      source_url: "https://example.com/source",
      status: "pending_review",
      submitted_at: new Date().toISOString(),
      submitter_id: submitterId,
      submitter_relationship: "E2E contributor",
      supporting_note: "Seeded for E2E moderation coverage.",
      website_url: "https://example.com",
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    throw new Error(`Unable to seed pending submission: ${error?.message ?? "unknown error"}`);
  }

  return data as { id: string; slug: string | null };
}

export async function cleanupE2eData(admin: SupabaseClient, id: string) {
  await admin.from("organizations").delete().ilike("slug", `${id}%`);
  await admin.from("organizations").delete().ilike("name", `%${id}%`);
}
