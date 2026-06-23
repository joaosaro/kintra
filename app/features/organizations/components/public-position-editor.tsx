import { useTranslation } from "react-i18next";

import { Field, Select, TextArea } from "~/components/ui/field";
import { publicPositionStatuses } from "~/lib/organizations/types";

import { InlineEditSection } from "./inline-edit-section";
import { publicPositionStatusLabels } from "./organization-profile-data";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function PublicPositionEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection
      buttonLabel={t("Edit political alignment")}
      intent="edit:public-position"
      title={t("Political alignment disclosure")}
    >
      <Field label={t("Political alignment disclosure")} hint={t("Optional")}>
        <Select name="publicPositionStatus" defaultValue={organization.publicPositionStatus ?? ""}>
          <option value="">{t("Not specified")}</option>
          {publicPositionStatuses.map((status) => (
            <option key={status} value={status}>
              {t(publicPositionStatusLabels[status])}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t("Explanation")} hint={t("Optional")}>
        <TextArea
          name="publicPositionText"
          rows={4}
          defaultValue={organization.publicPositionText ?? ""}
          placeholder={t(
            "Explain the reasoning for this classification. Include public evidence, dates, and links where available. If the alignment is inferred, make clear it is not an official position.",
          )}
        />
      </Field>
    </InlineEditSection>
  );
}
