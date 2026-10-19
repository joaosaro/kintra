import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

// Creates a throwaway organization owner on a LOCAL Supabase stack (`supabase start`).
// It uses the stack's service-role key, which is why it refuses to run against anything that is
// not localhost. See docs/testing.md.
const url = process.env.VITE_SUPABASE_URL ?? "";
const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "";
const serviceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY ?? "";

export const hasLocalSupabase =
  /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url) &&
  Boolean(publishableKey) &&
  Boolean(serviceRoleKey);

// Container name follows `supabase start` (supabase_db_<project_id> from supabase/config.toml).
function runSql(sql: string) {
  execFileSync(
    "docker",
    ["exec", "supabase_db_kintra", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-c", sql],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
}

// Signs in through the same cookie handling the app uses, so the cookie format matches.
async function signIn(baseURL: string, email: string, password: string) {
  const jar = new Map<string, string>();
  const userClient = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (cookiesToSet) => {
        for (const { name, value } of cookiesToSet) {
          jar.set(name, value);
        }
      },
    },
  });
  const { error } = await userClient.auth.signInWithPassword({ email, password });

  if (error) {
    throw new Error(`Unable to sign in ${email}: ${error.message}`);
  }

  return [...jar].map(([name, value]) => ({ name, url: baseURL, value }));
}

export type OwnerFixture = {
  cookies: Array<{ name: string; url: string; value: string }>;
  dispose: () => Promise<void>;
  slug: string;
};

export async function createOwnerFixture(baseURL: string): Promise<OwnerFixture> {
  if (!hasLocalSupabase) {
    throw new Error("Owner fixture only runs against a local Supabase stack.");
  }

  const id = randomUUID().slice(0, 8);
  const email = `e2e-owner-${id}@example.test`;
  const password = `pw-${randomUUID()}`;
  const slug = `e2e-owner-org-${id}`;
  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false } });

  const { data: created, error: userError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    password,
  });

  if (userError || !created.user) {
    throw new Error(`Unable to create owner: ${userError?.message}`);
  }

  const userId = created.user.id;
  const spaceId = randomUUID();

  try {
    // The service role cannot run the table triggers (they call into the private schema), so the
    // organization is seeded as the database owner with psql in the local database container.
    runSql(`
      insert into public.spaces (id, name, owner_user_id, slug, status, submitter_id)
      values ('${spaceId}', 'E2E Owner Org ${id}', '${userId}', '${slug}', 'approved', '${userId}')
    `);
  } catch (error) {
    await admin.auth.admin.deleteUser(userId);
    throw error;
  }

  return {
    cookies: await signIn(baseURL, email, password),
    dispose: async () => {
      const { data: photos } = await admin
        .from("spaces_photos")
        .select("object_path")
        .eq("space_id", spaceId);
      const { data: row } = await admin
        .from("spaces")
        .select("logo_object_path")
        .eq("id", spaceId)
        .maybeSingle();
      const paths = [
        ...(photos ?? []).map((photo) => photo.object_path as string),
        ...(row?.logo_object_path ? [row.logo_object_path as string] : []),
      ];

      if (paths.length > 0) {
        await admin.storage.from("submission-photos").remove(paths);
      }

      runSql(`delete from public.spaces where id = '${spaceId}'`);
      await admin.auth.admin.deleteUser(userId);
    },
    slug,
  };
}

export type ClaimantFixture = {
  cookies: Array<{ name: string; url: string; value: string }>;
  dispose: () => Promise<void>;
  slug: string;
};

// A signed-in user with no roles or ownership, next to an approved organization nobody owns yet.
export async function createClaimantFixture(baseURL: string): Promise<ClaimantFixture> {
  if (!hasLocalSupabase) {
    throw new Error("Claimant fixture only runs against a local Supabase stack.");
  }

  const id = randomUUID().slice(0, 8);
  const email = `e2e-claimant-${id}@example.test`;
  const password = `pw-${randomUUID()}`;
  const slug = `e2e-unowned-org-${id}`;
  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false } });

  const { data: created, error: userError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    password,
  });

  if (userError || !created.user) {
    throw new Error(`Unable to create claimant: ${userError?.message}`);
  }

  const userId = created.user.id;
  const spaceId = randomUUID();

  try {
    // No submitter and no owner: the claimant has no row-level link to the organization.
    runSql(`
      insert into public.spaces (id, name, slug, status)
      values ('${spaceId}', 'E2E Unowned Org ${id}', '${slug}', 'approved')
    `);
  } catch (error) {
    await admin.auth.admin.deleteUser(userId);
    throw error;
  }

  return {
    cookies: await signIn(baseURL, email, password),
    dispose: async () => {
      runSql(`delete from public.spaces where id = '${spaceId}'`);
      await admin.auth.admin.deleteUser(userId);
    },
    slug,
  };
}
