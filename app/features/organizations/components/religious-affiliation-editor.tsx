import { useTranslation } from "react-i18next";

import { Field, Select, TextArea } from "~/components/ui/field";
import { religiousAffiliationStatuses } from "~/lib/organizations/types";

import { InlineEditSection } from "./inline-edit-section";
import { religiousAffiliationStatusLabels } from "./organization-profile-data";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function ReligiousAffiliationEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection
      buttonLabel={t("Edit religious affiliation")}
      intent="edit:religious-affiliation"
      title={t("Religious affiliation disclosure")}
    >
      <Field label={t("Religious affiliation disclosure")} hint={t("Optional")}>
        <Select
          name="religiousAffiliationStatus"
          defaultValue={organization.religiousAffiliationStatus ?? ""}
        >
          <option value="">{t("Not specified")}</option>
          {religiousAffiliationStatuses.map((status) => (
            <option key={status} value={status}>
              {t(religiousAffiliationStatusLabels[status])}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t("Explanation")} hint={t("Optional")}>
        <TextArea
          name="religiousAffiliationText"
          rows={4}
          defaultValue={organization.religiousAffiliationText ?? ""}
          placeholder={t(
            "Explain the reasoning for this religious affiliation classification. Include public evidence, dates, and links where available. If the affiliation is inferred, make clear it is not an official position.",
          )}
        />
      </Field>
    </InlineEditSection>
  );
}
