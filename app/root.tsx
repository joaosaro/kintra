import { data } from "react-router";

import { RootApp } from "~/components/root/root-app";
import { RootErrorBoundary } from "~/components/root/root-error-boundary";
import { RootLayout } from "~/components/root/root-layout";
import { loadRootAuthState } from "~/lib/auth/session.server";
import { applySecurityHeaders } from "~/lib/security/security-headers.server";

import type { Route } from "./+types/root";
import "./styles/global.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export const Layout = RootLayout;
export const ErrorBoundary = RootErrorBoundary;

export function headers({ loaderHeaders }: Route.HeadersArgs) {
  return applySecurityHeaders(new Headers(loaderHeaders));
}

export async function loader({ request }: Route.LoaderArgs) {
  const {
    headers,
    locale,
    pendingOwnershipClaimCount,
    pendingReviewCount,
    pendingTeamJoinRequestCount,
    user,
  } = await loadRootAuthState(request);

  return data(
    { locale, pendingOwnershipClaimCount, pendingReviewCount, pendingTeamJoinRequestCount, user },
    { headers },
  );
}

export default RootApp;
