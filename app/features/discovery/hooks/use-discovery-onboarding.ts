import { useEffect, useState } from "react";
import { useLocation } from "react-router";

const DISCOVERY_ONBOARDING_STORAGE_KEY = "kintrae:discovery-intro:v1";
const DISCOVERY_SEARCH_PARAMS = [
  "q",
  "category",
  "legalForm",
  "type",
  "umbrellaStructure",
  "publicPosition",
  "religiousAffiliation",
  "region",
  "city",
  "neighborhood",
] as const;

function rememberOnboardingDismissal() {
  try {
    window.localStorage.setItem(DISCOVERY_ONBOARDING_STORAGE_KEY, "dismissed");
  } catch {
    // Local storage is an enhancement; privacy settings must not block discovery.
  }
}

function hasDismissedOnboarding() {
  try {
    return window.localStorage.getItem(DISCOVERY_ONBOARDING_STORAGE_KEY) === "dismissed";
  } catch {
    return false;
  }
}

function hasActiveDiscoveryParams(search: string) {
  const searchParams = new URLSearchParams(search);

  return DISCOVERY_SEARCH_PARAMS.some((param) => searchParams.has(param));
}

export function useDiscoveryOnboarding(enabled: boolean) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!enabled || hasActiveDiscoveryParams(location.search) || hasDismissedOnboarding()) {
      return;
    }

    const timer = window.setTimeout(() => setIsOpen(true), 0);

    return () => window.clearTimeout(timer);
  }, [enabled, location.search]);

  function open() {
    setIsOpen(true);
  }

  function dismiss() {
    rememberOnboardingDismissal();
    setIsOpen(false);
  }

  return { dismiss, isOpen, open };
}
