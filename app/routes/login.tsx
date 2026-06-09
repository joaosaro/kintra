import { data, Link, redirect } from "react-router";

import type { Route } from "./+types/login";
import { getSafeReturnPath } from "~/lib/auth/redirects";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import * as styles from "./login.css";

const errorMessages: Record<string, string> = {
  missing_oauth_code:
    "Google did not return the information needed to sign you in. Please try again.",
  oauth_callback_failed:
    "We could not complete your Google sign-in. Please try again.",
  oauth_start_failed:
    "Google sign-in is not available right now. Please try again later.",
};

export function meta() {
  return [
    { title: "Sign in - Kintra" },
    {
      name: "description",
      content: "Sign in to Kintra with your Google account.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const requestUrl = new URL(request.url);
  const next = getSafeReturnPath(requestUrl.searchParams.get("next"));
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) return redirect(next, { headers });

  const errorCode = requestUrl.searchParams.get("error") ?? "";
  return data(
    {
      errorMessage: errorMessages[errorCode] ?? null,
      next,
    },
    { headers },
  );
}

export default function Login({ loaderData }: Route.ComponentProps) {
  const search = new URLSearchParams({ next: loaderData.next });

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <Link className={styles.logo} to="/" aria-label="Kintra home">
          KINTRA
        </Link>
        <div className={styles.content}>
          <p className={styles.eyebrow}>Your local network</p>
          <h1 className={styles.title} id="login-title">
            Sign in to Kintra
          </h1>
          <p className={styles.description}>
            Use your Google account to save organizations and take part in
            local communities.
          </p>
          {loaderData.errorMessage && (
            <p className={styles.error} role="alert">
              {loaderData.errorMessage}
            </p>
          )}
          <a
            className={styles.google}
            href={`/auth/google?${search.toString()}`}
          >
            <span className={styles.googleMark} aria-hidden="true">
              G
            </span>
            Continue with Google
          </a>
          <p className={styles.privacy}>
            Kintra receives your name, email, and profile photo from Google.
          </p>
          <Link className={styles.back} to="/">
            Back to map
          </Link>
        </div>
      </section>
    </main>
  );
}
