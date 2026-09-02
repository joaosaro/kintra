import { useTranslation } from "react-i18next";

import { Field, Select, TextArea } from "~/components/ui/field";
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
            <Select name="publicPositionStatus" defaultValue={submission.publicPositionStatus ?? ""}>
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
                "Explain the reasoning for this classification. Include public evidence, dates, and links where available. If the alignment is inferred, make clear it is not an official position.",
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
                "Explain the reasoning for this religious affiliation classification. Include public evidence, dates, and links where available. If the affiliation is inferred, make clear it is not an official position.",
              )}
            />
          </Field>
        </div>
      </section>
    </>
  );
}
