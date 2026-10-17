import type { User } from "@supabase/supabase-js";

const firstSignInWindowMs = 60_000;

/** A user is new when their first sign-in happened right after the account was created. */
export function isNewRegistration(user: Pick<User, "created_at" | "last_sign_in_at"> | null) {
  const createdAt = user?.created_at ? new Date(user.created_at).getTime() : null;
  const lastSignInAt = user?.last_sign_in_at ? new Date(user.last_sign_in_at).getTime() : null;

  return (
    createdAt !== null &&
    lastSignInAt !== null &&
    Math.abs(lastSignInAt - createdAt) < firstSignInWindowMs
  );
}
