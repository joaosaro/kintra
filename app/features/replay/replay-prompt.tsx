import { useSyncExternalStore } from "react";

import { readReplayPrompt, saveReplayChoice, subscribeReplayChoice } from "~/lib/replay-choice";

import { ReplayBanner } from "./replay-banner";

/**
 * Asks once whether session replay may run. The server cannot read the answer, so
 * it renders nothing. Previews and local development ask too, so the question can
 * be tried there, but only builds with PostHog configured ever record.
 */
export function ReplayPrompt() {
  const prompt = useSyncExternalStore(subscribeReplayChoice, readReplayPrompt, () => "closed");

  if (prompt === "closed") {
    return null;
  }

  return <ReplayBanner focusOnOpen={prompt === "reopened"} onChoose={saveReplayChoice} />;
}
