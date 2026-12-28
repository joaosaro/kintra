import { useLocation } from "react-router";

import { useJoinPrompt } from "~/features/auth/hooks/use-join-prompt";
import { useLocalizedPath } from "~/lib/i18n-react";

import { JoinPromptCard } from "./join-prompt-card";

type JoinPromptProps = {
  isAuthenticated: boolean;
  /** The community profile being viewed; each one counts once toward the prompt. */
  slug: string;
};

function trackAccepted() {
  void import("~/lib/analytics.client").then(({ track }) =>
    track("sign_in_prompt_clicked", { source: "join_prompt" }),
  );
}

function trackClosed() {
  void import("~/lib/analytics.client").then(({ track }) => track("join_prompt_dismissed"));
}

/** Invites a signed-out visitor to create an account once they have opened several profiles. */
export function JoinPrompt({ isAuthenticated, slug }: JoinPromptProps) {
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const { dismiss, hide, isOpen } = useJoinPrompt(slug, isAuthenticated);

  if (!isOpen) {
    return null;
  }

  const loginSearch = new URLSearchParams({ next: location.pathname, context: "join-prompt" });

  return (
    <JoinPromptCard
      loginPath={`${localizedPath("/login")}?${loginSearch.toString()}`}
      // Only an explicit close is remembered; following the button hides it for now.
      onAccept={() => {
        trackAccepted();
        hide();
      }}
      onClose={() => {
        trackClosed();
        dismiss();
      }}
    />
  );
}
