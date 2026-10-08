import { useEffect, useState } from "react";

import type { OrganizationDetail } from "~/lib/organizations/types";

export type ShareStatus = "idle" | "copied" | "error";

export function useShareOrganization(organization: OrganizationDetail) {
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");

  useEffect(() => {
    if (shareStatus === "idle") {
      return;
    }

    const timeoutId = window.setTimeout(() => setShareStatus("idle"), 2500);

    return () => window.clearTimeout(timeoutId);
  }, [shareStatus]);

  function trackShare() {
    void import("~/lib/analytics.client").then(({ track }) => track("organization_shared"));
  }

  async function handleShare() {
    const shareUrl = new URL(window.location.href);
    shareUrl.hash = "";
    const shareData = {
      text: organization.description,
      title: organization.name,
      url: shareUrl.toString(),
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        trackShare();

        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      trackShare();
      setShareStatus("copied");
    } catch {
      setShareStatus("error");
    }
  }

  return { handleShare, shareStatus };
}
