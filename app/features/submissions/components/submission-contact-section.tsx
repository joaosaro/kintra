import { useTranslation } from "react-i18next";

import { OrganizationContactFields } from "~/features/organizations/components/organization-contact-fields";

import { type TKey } from "./submission-form-options";
import * as styles from "./submission-form.css";

import type { SubmissionFormSectionProps } from "./submission-form.types";

export function SubmissionContactSection({ errors, values }: SubmissionFormSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <span>03</span>
        <div>
          <h2>{t("Contact and context")}</h2>
          <p>{t("Help reviewers verify the information.")}</p>
        </div>
      </div>
      <div className={styles.fields}>
        <OrganizationContactFields
          errors={{
            contactEmail: errors.contactEmail ? t(errors.contactEmail as TKey) : undefined,
            evidence: errors.evidence ? t(errors.evidence as TKey) : undefined,
            sourceUrl: errors.sourceUrl ? t(errors.sourceUrl as TKey) : undefined,
            submitterRelationship: errors.submitterRelationship
              ? t(errors.submitterRelationship as TKey)
              : undefined,
            websiteUrl: errors.websiteUrl ? t(errors.websiteUrl as TKey) : undefined,
          }}
          showSubmissionContext
          sourceFieldsetClassName={styles.sourceFieldset}
          values={values}
        />
        <fieldset className={styles.claimFieldset}>
          <label
            aria-label={t("I represent this community and want to claim its profile")}
            htmlFor="claim-request"
          >
            <input
              defaultChecked={values.claimRequested}
              id="claim-request"
              name="claimRequest"
              type="checkbox"
              value="1"
            />
            <span>
              <strong>{t("I represent this community and want to claim its profile")}</strong>
              <small>
                {t(
                  "When the community is approved, a profile claim is opened for you. Kintrae reviews it before you can manage the profile.",
                )}
              </small>
            </span>
          </label>
        </fieldset>
      </div>
    </section>
  );
}
