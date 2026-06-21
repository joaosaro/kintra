import { useTranslation } from "react-i18next";

import { Field, TextArea } from "~/components/ui/field";

import { InlineEditSection } from "./inline-edit-section";
import { activityText, profileTextareaMaxLength } from "./organization-profile-data";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function ActivitiesEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection
      buttonLabel={t("Edit activities")}
      intent="edit:activities"
      title={t("Featured activities")}
    >
      <Field label={t("Activities")} hideLabel>
        <TextArea
          name="activitiesText"
          rows={8}
          maxLength={profileTextareaMaxLength}
          defaultValue={activityText(organization)}
        />
      </Field>
    </InlineEditSection>
  );
}
