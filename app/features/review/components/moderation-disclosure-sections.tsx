import { useTranslation } from "react-i18next";

import { Field, Select, TextArea } from "~/components/ui/field";
import { profileCompletionFieldIds as fieldIds } from "~/features/organizations/components/profile-completion-field-ids";
import { publicPositionStatuses, religiousAffiliationStatuses } from "~/lib/organizations/types";

import {
  publicPositionStatusLabels,
  religiousAffiliationStatusLabels,
} from "./organization-edit-form-options";
import * as styles from "./organization-edit-form.css";

import type { EditableSubmission } from "./organization-edit-form.types";

export function ModerationDisclosureSections({ submission }: { submission: EditableSubmission }) {
  const { t } = useTranslation();

  return (
    <>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t("Political alignment disclosure")}</h2>
        <div className={styles.fields}>
          <Field label={t("Political alignment disclosure")} hint={t("Optional")}>
            <Select
              id={fieldIds.publicPosition}
              name="publicPositionStatus"
              defaultValue={submission.publicPositionStatus ?? ""}
            >
              <option value="">{t("Not specified")}</option>
              {publicPositionStatuses.map((value) => (
                <option key={value} value={value}>
                  {t(publicPositionStatusLabels[value])}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("Explanation")} hint={t("Optional")}>
            <TextArea
              name="publicPositionText"
              rows={4}
              defaultValue={submission.publicPositionText ?? ""}
              placeholder={t(
                "Record only a position the organization has stated publicly. Include the source, source date, reviewer, public wording, next review date, and link. Do not infer an alignment from its activities, members, or audience.",
              )}
            />
          </Field>
        </div>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t("Religious affiliation disclosure")}</h2>
        <div className={styles.fields}>
          <Field label={t("Religious affiliation disclosure")} hint={t("Optional")}>
            <Select
              id={fieldIds.religiousAffiliation}
              name="religiousAffiliationStatus"
              defaultValue={submission.religiousAffiliationStatus ?? ""}
            >
              <option value="">{t("Not specified")}</option>
              {religiousAffiliationStatuses.map((value) => (
                <option key={value} value={value}>
                  {t(religiousAffiliationStatusLabels[value])}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("Explanation")} hint={t("Optional")}>
            <TextArea
              name="religiousAffiliationText"
              rows={4}
              defaultValue={submission.religiousAffiliationText ?? ""}
              placeholder={t(
                "Record only an affiliation the organization has stated publicly. Include the source, source date, reviewer, public wording, next review date, and link. Do not infer an affiliation from its activities, members, or audience.",
              )}
            />
          </Field>
        </div>
      </section>
    </>
  );
}
