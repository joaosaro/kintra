import { useSyncExternalStore } from "react";

import {
  isReplayAvailable,
  readReplayPrompt,
  saveReplayChoice,
  subscribeReplayChoice,
} from "~/lib/replay-choice";

import { ReplayBanner } from "./replay-banner";

/** Asks once whether session replay may run. The server cannot read the answer, so it renders nothing. */
export function ReplayPrompt() {
  const prompt = useSyncExternalStore(subscribeReplayChoice, readReplayPrompt, () => "closed");

  if (!isReplayAvailable || prompt === "closed") {
    return null;
  }

  return <ReplayBanner focusOnOpen={prompt === "reopened"} onChoose={saveReplayChoice} />;
}
