import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigation } from "react-router";

import * as styles from "./navigation-progress.css";

// Navigations faster than this (e.g. prefetched links) finish without a flash.
const SHOW_DELAY_MS = 150;
const DONE_DURATION_MS = 500;

type Phase = keyof typeof styles.bar;

/**
 * Thin bar along the top of the viewport while the router loads the next page.
 * Only tracks page navigations; in-page form submissions show their own
 * pending state.
 */
export function NavigationProgress() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const isNavigating = navigation.state !== "idle" && navigation.location !== undefined;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = isNavigating
      ? window.setTimeout(() => setVisible(true), SHOW_DELAY_MS)
      : window.setTimeout(() => setVisible(false), DONE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [isNavigating]);

  const phase: Phase = visible ? (isNavigating ? "loading" : "done") : "idle";

  return (
    <div
      aria-hidden={phase !== "loading"}
      aria-label={t("Loading page")}
      className={styles.bar[phase]}
      role="progressbar"
    />
  );
}
