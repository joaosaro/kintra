const storageKey = "kintrae:replay-choice:v1";
const listeners = new Set<() => void>();
let reopened = false;

export type ReplayChoice = "allowed" | "declined";

/** Replay runs only where PostHog does: production builds with a configured project. */
export const isReplayAvailable =
  import.meta.env.PROD &&
  Boolean(import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN) &&
  Boolean(import.meta.env.VITE_PUBLIC_POSTHOG_HOST);

/** The visitor's answer, or null when they have not been asked yet. */
export function readReplayChoice(): ReplayChoice | null {
  try {
    const value = window.localStorage.getItem(storageKey);

    return value === "allowed" || value === "declined" ? value : null;
  } catch {
    // Without storage the answer cannot be remembered, so never ask or record.
    return "declined";
  }
}

export function subscribeReplayChoice(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function saveReplayChoice(choice: ReplayChoice) {
  reopened = false;

  try {
    window.localStorage.setItem(storageKey, choice);
  } catch {
    // An answer that cannot be stored counts as declined; see readReplayChoice.
  }

  notify();
}

/** Shows the question again so an earlier answer can be changed. */
export function reopenReplayChoice() {
  reopened = true;
  notify();
}

export function readReplayPrompt() {
  if (reopened) {
    return "reopened";
  }

  return readReplayChoice() === null ? "first-visit" : "closed";
}
