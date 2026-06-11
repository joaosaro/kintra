import { useEffect, useState, useSyncExternalStore } from "react";

const mobileQuery = "(max-width: 900px)";

function subscribeMobileViewport(onStoreChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const mediaQuery = window.matchMedia(mobileQuery);
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", onStoreChange);
    return () => mediaQuery.removeEventListener("change", onStoreChange);
  }

  mediaQuery.addListener(onStoreChange);
  return () => mediaQuery.removeListener(onStoreChange);
}

function getMobileViewportSnapshot() {
  if (typeof window.matchMedia !== "function") return false;
  return window.matchMedia(mobileQuery).matches;
}

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

export function useIsMobileViewport() {
  return useSyncExternalStore(
    subscribeMobileViewport,
    getMobileViewportSnapshot,
    () => false,
  );
}
