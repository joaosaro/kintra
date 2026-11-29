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
      insert into public.spaces (id, name, slug, status, submitter_id)
      values ('${spaceId}', 'E2E Owner Org ${id}', '${slug}', 'approved', '${userId}');
      insert into public.spaces_representatives (space_id, user_id, source)
      values ('${spaceId}', '${userId}', 'assignment');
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
// With `owned`, another user already owns the organization, so the claimant challenges ownership.
export async function createClaimantFixture(
  baseURL: string,
  { owned = false }: { owned?: boolean } = {},
): Promise<ClaimantFixture> {
  if (!hasLocalSupabase) {
    throw new Error("Claimant fixture only runs against a local Supabase stack.");
  }

  const id = randomUUID().slice(0, 8);
  const email = `e2e-claimant-${id}@example.test`;
  const password = `pw-${randomUUID()}`;
  const slug = `e2e-${owned ? "owned" : "unowned"}-org-${id}`;
  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
  const userIds: string[] = [];

  async function createUser(userEmail: string) {
    const { data: created, error } = await admin.auth.admin.createUser({
      email: userEmail,
      email_confirm: true,
      password,
    });

    if (error || !created.user) {
      throw new Error(`Unable to create ${userEmail}: ${error?.message}`);
    }

    userIds.push(created.user.id);

    return created.user.id;
  }

  async function deleteUsers() {
    for (const userId of userIds) {
      await admin.auth.admin.deleteUser(userId);
    }
  }

  const spaceId = randomUUID();

  try {
    await createUser(email);
    const ownerId = owned ? await createUser(`e2e-current-owner-${id}@example.test`) : null;
    const addOwner = ownerId
      ? `insert into public.spaces_representatives (space_id, user_id, source)
         values ('${spaceId}', '${ownerId}', 'assignment');`
      : "";

    // No submitter, and the claimant is never the owner: the claimant has no row-level link to the
    // organization.
    runSql(`
      insert into public.spaces (id, name, slug, status)
      values ('${spaceId}', 'E2E ${owned ? "Owned" : "Unowned"} Org ${id}', '${slug}', 'approved');
      ${addOwner}
    `);
  } catch (error) {
    await deleteUsers();
    throw error;
  }

  return {
    cookies: await signIn(baseURL, email, password),
    dispose: async () => {
      runSql(`delete from public.spaces where id = '${spaceId}'`);
      await deleteUsers();
    },
    slug,
  };
}

export type CuratorFixture = {
  cookies: Array<{ name: string; url: string; value: string }>;
  dispose: () => Promise<void>;
  newOwnerEmail: string;
  organizationName: string;
};

// A signed-in curator, an approved organization nobody owns, and a second account the curator
// can make its owner.
export async function createCuratorFixture(baseURL: string): Promise<CuratorFixture> {
  if (!hasLocalSupabase) {
    throw new Error("Curator fixture only runs against a local Supabase stack.");
  }

  const id = randomUUID().slice(0, 8);
  const email = `e2e-curator-${id}@example.test`;
  const newOwnerEmail = `e2e-assigned-owner-${id}@example.test`;
  const password = `pw-${randomUUID()}`;
  const slug = `e2e-assign-org-${id}`;
  const organizationName = `E2E Assign Org ${id}`;
  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
  const userIds: string[] = [];

  async function createUser(userEmail: string) {
    const { data: created, error } = await admin.auth.admin.createUser({
      email: userEmail,
      email_confirm: true,
      password,
    });

    if (error || !created.user) {
      throw new Error(`Unable to create ${userEmail}: ${error?.message}`);
    }

    userIds.push(created.user.id);

    return created.user.id;
  }

  async function deleteUsers() {
    for (const userId of userIds) {
      await admin.auth.admin.deleteUser(userId);
    }
  }

  const spaceId = randomUUID();

  try {
    const curatorId = await createUser(email);
    await createUser(newOwnerEmail);

    runSql(`
      insert into public.user_roles (user_id, role) values ('${curatorId}', 'curator')
      on conflict (user_id) do update set role = excluded.role;
      insert into public.spaces (id, name, slug, status)
      values ('${spaceId}', '${organizationName}', '${slug}', 'approved');
    `);
  } catch (error) {
    await deleteUsers();
    throw error;
  }

  const dispose = async () => {
    runSql(`
      delete from public.organization_owner_assignments where organization_id = '${spaceId}';
      delete from public.spaces where id = '${spaceId}';
    `);
    await deleteUsers();
  };

  try {
    return {
      cookies: await signIn(baseURL, email, password),
      dispose,
      newOwnerEmail,
      organizationName,
    };
  } catch (error) {
    await dispose();
    throw error;
  }
}

export type TeamMember = {
  cookies: Array<{ name: string; url: string; value: string }>;
  email: string;
};

export type TeamFixture = {
  curator: TeamMember;
  dispose: () => Promise<void>;
  first: TeamMember;
  second: TeamMember;
  slug: string;
};

// An approved organization with one representative, a colleague who is not one
// yet, and a curator.
export async function createTeamFixture(baseURL: string): Promise<TeamFixture> {
  if (!hasLocalSupabase) {
    throw new Error("Team fixture only runs against a local Supabase stack.");
  }

  const id = randomUUID().slice(0, 8);
  const password = `pw-${randomUUID()}`;
  const slug = `e2e-team-org-${id}`;
  const spaceId = randomUUID();
  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
  const userIds: string[] = [];
  const emails = {
    curator: `e2e-team-curator-${id}@example.test`,
    first: `e2e-team-first-${id}@example.test`,
    second: `e2e-team-second-${id}@example.test`,
  };

  async function createUser(email: string) {
    const { data: created, error } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      password,
    });

    if (error || !created.user) {
      throw new Error(`Unable to create ${email}: ${error?.message}`);
    }

    userIds.push(created.user.id);

    return created.user.id;
  }

  const dispose = async () => {
    runSql(`
      delete from public.organization_representative_events where organization_id = '${spaceId}';
      delete from public.spaces where id = '${spaceId}';
    `);

    for (const userId of userIds) {
      await admin.auth.admin.deleteUser(userId);
    }
  };

  try {
    const firstId = await createUser(emails.first);
    await createUser(emails.second);
    const curatorId = await createUser(emails.curator);

    runSql(`
      insert into public.user_roles (user_id, role) values ('${curatorId}', 'curator')
      on conflict (user_id) do update set role = excluded.role;
      insert into public.spaces (id, name, slug, status)
      values ('${spaceId}', 'E2E Team Org ${id}', '${slug}', 'approved');
      insert into public.spaces_representatives (space_id, user_id, source)
      values ('${spaceId}', '${firstId}', 'assignment');
    `);

    const member = async (email: string) => ({
      cookies: await signIn(baseURL, email, password),
      email,
    });

    return {
      curator: await member(emails.curator),
      dispose,
      first: await member(emails.first),
      second: await member(emails.second),
      slug,
    };
  } catch (error) {
    await dispose();
    throw error;
  }
}
