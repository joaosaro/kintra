import { startOAuthSignIn } from "~/lib/auth/oauth.server";

import type { Route } from "./+types/auth.google";

export async function loader({ request }: Route.LoaderArgs) {
  return startOAuthSignIn(request, "google");
}
