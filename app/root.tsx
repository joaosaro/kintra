import "@fontsource/jost/latin-500.css";
import "@fontsource/jost/latin-600.css";
import "@fontsource/jost/latin-700.css";

import { data } from "react-router";

import { RootApp } from "~/components/root/root-app";
import { RootErrorBoundary } from "~/components/root/root-error-boundary";
import { RootLayout } from "~/components/root/root-layout";
import { loadRootAuthState } from "~/lib/auth/session.server";
import { listCategories } from "~/lib/categories/categories.server";
import { applySecurityHeaders } from "~/lib/security/security-headers.server";
import { getSiteUrl } from "~/lib/site-url.server";
import { createSupabasePublicClient } from "~/lib/supabase.server";

import type { Route } from "./+types/root";
import "./styles/global.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
];

export const Layout = RootLayout;

export const ErrorBoundary = RootErrorBoundary;

export function headers({ loaderHeaders }: Route.HeadersArgs) {
  return applySecurityHeaders(new Headers(loaderHeaders));
}

export async function loader({ request }: Route.LoaderArgs) {
  const [
    {
      headers,
      incompleteOwnedProfileCount,
      locale,
      pendingOwnershipClaimCount,
      pendingReviewCount,
      pendingTeamJoinRequestCount,
      user,
    },
    categories,
  ] = await Promise.all([
    loadRootAuthState(request),
    // Public data: read without the session so it never depends on who is signed in.
    listCategories(createSupabasePublicClient()).catch((error) => {
      console.error("Unable to load categories.", error);

      return [];
    }),
  ]);

  return data(
    {
      categories,
      incompleteOwnedProfileCount,
      locale,
      pendingOwnershipClaimCount,
      pendingReviewCount,
      pendingTeamJoinRequestCount,
      siteUrl: getSiteUrl(request),
      user,
    },
    { headers },
  );
}

export default RootApp;
