import { Form, Link, useLocation, useRouteLoaderData } from "react-router";
import { Icon } from "~/components/icons";
import type { AuthUser } from "~/lib/auth/user";
import * as styles from "./site-header.css";

export function SiteHeader({ mode }: { mode: "discovery" | "profile" }) {
  const location = useLocation();
  const rootData = useRouteLoaderData("root") as
    | { user: AuthUser | null }
    | undefined;
  const user = rootData?.user ?? null;
  const returnPath = `${location.pathname}${location.search}`;
  const loginSearch = new URLSearchParams({ next: returnPath });

  return (
    <header className={styles.header}>
      <Link className={styles.logo} to="/" aria-label="Kintra home">KINTRA</Link>
      <p className={styles.tagline}>
        {mode === "discovery" ? "Local communities and initiatives." : "Explore Lisbon's social fabric."}
      </p>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link className={styles.secondary} to="/">Map</Link>
        <a className={styles.secondary} href="#about">About</a>
        <a className={styles.secondary} href="#organizations">For organizations</a>
        <a className={styles.saved} href="#saved"><Icon className={styles.icon} name="bookmark" />Saved</a>
        {user ? (
          <details className={styles.account}>
            <summary className={styles.accountSummary}>
              {user.avatarUrl ? (
                <img
                  className={styles.avatarImage}
                  src={user.avatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className={styles.avatarFallback} aria-hidden="true">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className={styles.accountName}>{user.name}</span>
            </summary>
            <div className={styles.accountMenu}>
              <div className={styles.accountIdentity}>
                <strong>{user.name}</strong>
                <span className={styles.accountEmail}>{user.email}</span>
              </div>
              <Link className={styles.accountLink} to="/profile">
                View profile
              </Link>
              <Form action="/logout" method="post">
                <button className={styles.signOut} type="submit">
                  Sign out
                </button>
              </Form>
            </div>
          </details>
        ) : (
          <Link
            className={styles.signIn}
            to={`/login?${loginSearch.toString()}`}
          >
            Sign in
          </Link>
        )}
      </nav>
    </header>
  );
}
