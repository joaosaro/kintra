import { useEffect, useSyncExternalStore } from "react";

import {
  JOIN_PROMPT_STORAGE_KEY,
  addViewedProfile,
  shouldShowJoinPrompt,
} from "~/lib/auth/join-prompt";
import { readReplayPrompt, subscribeReplayChoice } from "~/lib/replay-choice";

const listeners = new Set<() => void>();
// Profiles opened during this page load. Held in memory only and never written
// to the device, so it resets on a full reload.
let viewedProfiles: string[] = [];
// Keeps the prompt closed for this page load: after its button is followed, and
// when storage refuses the write on close.
let hiddenThisPageLoad = false;
let shownTracked = false;

function readDismissed() {
  if (hiddenThisPageLoad) {
    return true;
  }

  try {
    return window.localStorage.getItem(JOIN_PROMPT_STORAGE_KEY) === "dismissed";
  } catch {
    // Without storage the prompt could never stay closed, so keep it hidden.
    return true;
  }
}

function readServerOpen() {
  // The server cannot read storage or count views, so it renders the prompt closed.
  return false;
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  const unsubscribeReplayChoice = subscribeReplayChoice(listener);
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    unsubscribeReplayChoice();
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function recordViewedProfile(slug: string) {
  const next = addViewedProfile(viewedProfiles, slug);

  if (next.length !== viewedProfiles.length) {
    viewedProfiles = next;
    notify();
  }
}

/** Closes the prompt for this page load only; nothing is stored. */
function hideJoinPrompt() {
  hiddenThisPageLoad = true;
  notify();
}

/** Closes the prompt and remembers that choice in this browser. */
function dismissJoinPrompt() {
  hiddenThisPageLoad = true;

  try {
    window.localStorage.setItem(JOIN_PROMPT_STORAGE_KEY, "dismissed");
  } catch {
    // Local storage is an enhancement; privacy settings must not break the page.
  }

  notify();
}

/**
 * One invitation to create an account, for signed-out visitors who have opened
 * several community profiles. Profile pages remount between visits, so the
 * count lives in this module rather than in component state.
 */
export function useJoinPrompt(slug: string, isAuthenticated: boolean) {
  const isOpen = useSyncExternalStore(
    subscribe,
    () =>
      // Both sit at the bottom edge, so the session replay question goes first.
      readReplayPrompt() === "closed" &&
      shouldShowJoinPrompt({
        dismissed: readDismissed(),
        isAuthenticated,
        viewedProfileCount: viewedProfiles.length,
      }),
    readServerOpen,
  );

  useEffect(() => {
    if (!isAuthenticated) {
      recordViewedProfile(slug);
    }
  }, [isAuthenticated, slug]);

  useEffect(() => {
    if (isOpen && !shownTracked) {
      shownTracked = true;
      void import("~/lib/analytics.client").then(({ track }) => track("join_prompt_shown"));
    }
  }, [isOpen]);

  return { dismiss: dismissJoinPrompt, hide: hideJoinPrompt, isOpen };
}
