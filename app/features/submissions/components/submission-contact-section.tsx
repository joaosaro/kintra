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
      </div>
    </section>
  );
}
