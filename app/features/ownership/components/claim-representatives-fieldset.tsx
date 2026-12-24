import { useTranslation } from "react-i18next";

import * as styles from "./ownership-page.css";

import type { ClaimRepresentative, RepresentativeSource } from "~/lib/ownership/types";

export type ClaimRepresentativesFieldsetProps = {
  representatives: ClaimRepresentative[];
};

/** Current representatives on a claim, with the ones to remove if the curator replaces access. */
export function ClaimRepresentativesFieldset({
  representatives,
}: ClaimRepresentativesFieldsetProps) {
  const { t } = useTranslation();
  const sourceLabels: Record<RepresentativeSource, string> = {
    assignment: t("Assigned by a curator"),
    claim: t("Approved claim"),
    invitation: t("Added by a representative"),
    legacy: t("Had access before multiple representatives"),
  };

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>{t("Current representatives")}</legend>
      <p className={styles.muted}>
        {t("To replace access, select who to remove. Otherwise, everyone keeps it.")}
      </p>
      {representatives.map((representative) => (
        <label className={styles.checkboxRow} key={representative.userId}>
          <input name="replaceUserId" type="checkbox" value={representative.userId} />
          <span data-replay="mask">
            {representative.displayName || t("Registered user")} ·{" "}
            {/* The account id keeps rows distinct if the email cannot be loaded. */}
            {representative.email ?? representative.userId} ({sourceLabels[representative.source]})
          </span>
        </label>
      ))}
    </fieldset>
  );
}
