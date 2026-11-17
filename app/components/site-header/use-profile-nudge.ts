import { useEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router";

import { unlocalizePath } from "~/lib/i18n";

const PROFILE_NUDGE_STORAGE_KEY = "kintrae:profile-nudge:v1";
const listeners = new Set<() => void>();
// Keeps the nudge closed for this page load even when storage refuses the write.
let dismissedThisPageLoad = false;

function readDismissed() {
  if (dismissedThisPageLoad) {
    return true;
  }

  try {
    return window.localStorage.getItem(PROFILE_NUDGE_STORAGE_KEY) === "dismissed";
  } catch {
    // Without storage the nudge could never stay closed, so keep it hidden.
    return true;
  }
}

function readServerDismissed() {
  // The server cannot read storage, so it renders the nudge closed.
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function dismissProfileNudge() {
  dismissedThisPageLoad = true;

  try {
    window.localStorage.setItem(PROFILE_NUDGE_STORAGE_KEY, "dismissed");
  } catch {
    // Local storage is an enhancement; privacy settings must not break the page.
  }

  for (const listener of listeners) {
    listener();
  }
}

/**
 * One-time tip about the member's display name and picture. Every page renders
 * its own header, so dismissal lives in storage rather than component state.
 */
export function useProfileNudge() {
  const location = useLocation();
  const onSettings = unlocalizePath(location.pathname) === "/profile/settings";
  const dismissed = useSyncExternalStore(subscribe, readDismissed, readServerDismissed);

  // Reaching the settings page is what the nudge asks for.
  useEffect(() => {
    if (onSettings) {
      dismissProfileNudge();
    }
  }, [onSettings]);

  return { dismiss: dismissProfileNudge, isOpen: !dismissed && !onSettings };
}
