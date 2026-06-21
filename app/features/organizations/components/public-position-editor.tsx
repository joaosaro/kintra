import { useTranslation } from "react-i18next";

import { Field, TextArea } from "~/components/ui/field";
import { publicPositionStatuses, type PublicPositionStatus } from "~/lib/organizations/types";

import { InlineEditSection } from "./inline-edit-section";
import { publicPositionStatusLabels } from "./organization-profile-data";
import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function PublicPositionEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection
      buttonLabel={t("Edit political alignment")}
      intent="edit:public-position"
      title={t("Political alignment disclosure")}
    >
      <Field label={t("Political alignment disclosure")}>
        <div className={styles.inlineRadioGroup}>
          {publicPositionStatuses.map((status) => (
            <label key={status}>
              <input
                type="radio"
                name="publicPositionStatus"
                value={status}
                defaultChecked={organization.publicPositionStatus === status}
              />
              {t(publicPositionStatusLabels[status as PublicPositionStatus])}
            </label>
          ))}
        </div>
      </Field>
      <Field label={t("Explanation (Portuguese)")} hint={t("Optional")}>
        <TextArea
          name="publicPositionTextPt"
          rows={4}
          defaultValue={organization.publicPositionTextPt ?? ""}
          lang="pt"
        />
      </Field>
      <Field label={t("Explanation (English)")} hint={t("Optional")}>
        <TextArea
          name="publicPositionTextEn"
          rows={4}
          defaultValue={organization.publicPositionTextEn ?? ""}
          lang="en"
          placeholder={t(
            "Explain the reasoning for this classification. Include public evidence, dates, and links where available. If the alignment is inferred, make clear it is not an official position.",
          )}
        />
      </Field>
    </InlineEditSection>
  );
}
