import { useSyncExternalStore } from "react";

const mobileQuery = "(max-width: 900px)";

function subscribeMobileViewport(onStoreChange: () => void) {
  if (typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mediaQuery = window.matchMedia(mobileQuery);

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", onStoreChange);

    return () => mediaQuery.removeEventListener("change", onStoreChange);
  }

  mediaQuery.addListener(onStoreChange);

  return () => mediaQuery.removeListener(onStoreChange);
}

function getMobileViewportSnapshot() {
  if (typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia(mobileQuery).matches;
}

function subscribeHydration() {
  return () => {};
}

export function useHydrated() {
  return useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
}

export function useIsMobileViewport() {
  return useSyncExternalStore(subscribeMobileViewport, getMobileViewportSnapshot, () => false);
}
