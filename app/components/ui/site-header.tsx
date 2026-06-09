import { useEffect, useId, useState } from "react";
import { Form, Link, useLocation, useRouteLoaderData } from "react-router";
import { Icon } from "~/components/icons";
import type { AuthUser } from "~/lib/auth/user";
import * as styles from "./site-header.css";

function UserAvatar({ user }: { user: AuthUser }) {
  return user.avatarUrl ? (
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
  );
}

export function SiteHeader({ mode }: { mode: "discovery" | "profile" }) {
  const location = useLocation();
  const rootData = useRouteLoaderData("root") as
    | { user: AuthUser | null }
    | undefined;
  const user = rootData?.user ?? null;
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerId = useId();
  const returnPath = `${location.pathname}${location.search}`;
  const loginSearch = new URLSearchParams({ next: returnPath });
  const loginPath = `/login?${loginSearch.toString()}`;
  const submissionPath = user
    ? "/submissions/new"
    : "/login?next=%2Fsubmissions%2Fnew";
  const mapCurrent = location.pathname === "/";
  const contributeCurrent = location.pathname === "/submissions/new";
  const profileCurrent = location.pathname === "/profile";
  const submissionsCurrent =
    location.pathname === "/submissions" ||
    location.pathname.startsWith("/submissions/");

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <Link className={styles.logo} to="/" aria-label="Kintra home">
          KINTRA
        </Link>
        <p className={styles.tagline}>
          {mode === "discovery"
            ? "Local communities and initiatives."
            : "Explore Lisbon's social fabric."}
        </p>
      </div>

      <nav className={styles.desktopNav} aria-label="Main navigation">
        <Link
          className={styles.secondary}
          to="/"
          aria-current={mapCurrent ? "page" : undefined}
        >
          Map
        </Link>
        <a className={styles.secondary} href="#about">
          About
        </a>
        <a className={styles.saved} href="#saved">
          <Icon className={styles.icon} name="bookmark" />
          Saved
        </a>
        <Link
          className={styles.contribute}
          to={submissionPath}
          aria-current={contributeCurrent ? "page" : undefined}
        >
          Contribute
        </Link>
        {user ? (
          <details className={styles.account}>
            <summary className={styles.accountSummary}>
              <UserAvatar user={user} />
              <span className={styles.accountName}>{user.name}</span>
            </summary>
            <div className={styles.accountMenu}>
              <div className={styles.accountIdentity}>
                <strong>{user.name}</strong>
                <span className={styles.accountEmail}>{user.email}</span>
              </div>
              <Link
                className={styles.accountLink}
                to="/profile"
                aria-current={profileCurrent ? "page" : undefined}
              >
                View profile
              </Link>
              <Link
                className={styles.accountLink}
                to="/submissions"
                aria-current={submissionsCurrent ? "page" : undefined}
              >
                My submissions
              </Link>
              <Form action="/logout" method="post">
                <button className={styles.signOut} type="submit">
                  Sign out
                </button>
              </Form>
            </div>
          </details>
        ) : (
          <Link className={styles.signIn} to={loginPath}>
            Sign in
          </Link>
        )}
      </nav>

      <button
        className={styles.menuButton}
        type="button"
        aria-expanded={menuOpen}
        aria-controls={drawerId}
        onClick={() => setMenuOpen(true)}
      >
        <span aria-hidden="true" className={styles.menuIcon}>
          <i />
          <i />
        </span>
        Menu
      </button>

      {menuOpen && (
        <div className={styles.mobileLayer}>
          <button
            className={styles.backdrop}
            type="button"
            aria-label="Dismiss mobile navigation"
            onClick={closeMenu}
          />
          <section
            className={styles.drawer}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className={styles.drawerHeader}>
              <span className={styles.drawerLogo}>KINTRA</span>
              <button
                className={styles.closeButton}
                type="button"
                aria-label="Close menu"
                onClick={closeMenu}
              >
                Close
              </button>
            </div>

            <nav className={styles.mobileNav} aria-label="Mobile menu">
              <Link
                to="/"
                aria-current={mapCurrent ? "page" : undefined}
                onClick={closeMenu}
              >
                Map
              </Link>
              <a href="#about" onClick={closeMenu}>
                About
              </a>
              <a href="#saved" onClick={closeMenu}>
                <Icon className={styles.icon} name="bookmark" />
                Saved
              </a>
              <Link
                className={styles.mobileContribute}
                to={submissionPath}
                aria-current={contributeCurrent ? "page" : undefined}
                onClick={closeMenu}
              >
                Contribute
              </Link>
            </nav>

            <div className={styles.mobileAccount}>
              {user ? (
                <>
                  <div className={styles.mobileIdentity}>
                    <UserAvatar user={user} />
                    <div>
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                  </div>
                  <Link
                    to="/profile"
                    aria-current={profileCurrent ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    View profile
                  </Link>
                  <Link
                    to="/submissions"
                    aria-current={submissionsCurrent ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    My submissions
                  </Link>
                  <Form action="/logout" method="post">
                    <button type="submit">Sign out</button>
                  </Form>
                </>
              ) : (
                <Link
                  className={styles.mobileSignIn}
                  to={loginPath}
                  onClick={closeMenu}
                >
                  Sign in
                </Link>
              )}
            </div>
          </section>
        </div>
      )}
    </header>
  );
}
