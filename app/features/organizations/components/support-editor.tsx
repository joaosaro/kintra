import { useTranslation } from "react-i18next";

import { Field, TextArea } from "~/components/ui/field";

import { InlineEditSection } from "./inline-edit-section";
import { profileTextareaMaxLength, supportText } from "./organization-profile-data";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function SupportEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection
      buttonLabel={t("Edit joining info")}
      intent="edit:support"
      title={t("How to join")}
    >
      <Field label={t("How to join")} hideLabel>
        <TextArea
          name="supportText"
          rows={8}
          maxLength={profileTextareaMaxLength}
          defaultValue={supportText(organization)}
        />
      </Field>
    </InlineEditSection>
  );
}
