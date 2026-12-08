import * as Sentry from "@sentry/react-router";
import { isbot } from "isbot";
import { isRouteErrorResponse } from "react-router";

import type { HandleErrorFunction } from "react-router";

/**
 * Requests the app has no page or form handler for. They are routine (bots
 * probing for `/mcp` or `/wp-admin`, old links, deleted organizations), so
 * they become warning logs in Sentry instead of error issues.
 */
const routeMissStatuses = new Set([404, 405]);

/** Sentry's limit for tag values. */
const maxTagLength = 200;

/** The status of a "not found" or "method not allowed" response; otherwise null. */
export function getRouteMissStatus(error: unknown): number | null {
  return isRouteErrorResponse(error) && routeMissStatuses.has(error.status) ? error.status : null;
}

/**
 * Names the browser or bot behind a request, so a report can tell a visitor
 * from a crawler. The user agent identifies software, not a person. A request
 * with no user agent is treated as a bot: browsers always send one.
 */
export function describeVisitor(userAgent: string | null) {
  const value = userAgent?.trim() ?? "";

  return {
    isBot: value === "" || isbot(value),
    userAgent: value === "" ? "unknown" : value.slice(0, maxTagLength),
  };
}

const reportError = Sentry.createSentryHandleError({ logErrors: true });

export const handleError: HandleErrorFunction = async (error, args) => {
  const { request } = args;

  if (request.signal.aborted) {
    return;
  }

  const visitor = describeVisitor(request.headers.get("user-agent"));
  const missStatus = getRouteMissStatus(error);

  if (missStatus === null) {
    // A real failure: report it as an error issue, tagged with who triggered it.
    await Sentry.withScope((scope) => {
      scope.setTags({ "visitor.bot": String(visitor.isBot), user_agent: visitor.userAgent });

      return reportError(error, args);
    });

    return;
  }

  // The path only: query strings stay out of Sentry.
  Sentry.logger.warn(missStatus === 404 ? "Page not found" : "Method not allowed", {
    "http.request.method": request.method,
    "http.response.status_code": missStatus,
    "url.path": new URL(request.url).pathname,
    "user_agent.original": visitor.userAgent,
    "visitor.bot": visitor.isBot,
  });
  // Serverless functions can freeze before the log buffer is sent.
  await Sentry.flush(2_000);
};
