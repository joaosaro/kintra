import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Button } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./replay-banner.css";

import type { ReplayChoice } from "~/lib/replay-choice";

type ReplayBannerProps = {
  /** Moves focus to the question when the visitor asked to see it again. */
  focusOnOpen?: boolean;
  onChoose: (choice: ReplayChoice) => void;
};

export function ReplayBanner({ focusOnOpen = false, onChoose }: ReplayBannerProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const titleId = useId();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (focusOnOpen) {
      ref.current?.focus();
    }
  }, [focusOnOpen]);

  return (
    <section
      aria-labelledby={titleId}
      className={focusOnOpen ? styles.banner : styles.firstVisitBanner}
      data-replay-banner=""
      ref={ref}
      tabIndex={-1}
    >
      <p className={styles.text}>
        <strong id={titleId}>{t("Can we record how you use Kintrae?")}</strong>{" "}
        {t("It shows us what is confusing. What you type and private details stay hidden.")}{" "}
        <Link className={styles.link} to={localizedPath("/legal/cookies")}>
          {t("How recording works")}
        </Link>
      </p>
      <div className={styles.actions}>
        <Button fullWidth size="sm" type="button" onClick={() => onChoose("declined")}>
          {t("No thanks")}
        </Button>
        <Button fullWidth size="sm" type="button" onClick={() => onChoose("allowed")}>
          {t("Allow")}
        </Button>
      </div>
    </section>
  );
}
