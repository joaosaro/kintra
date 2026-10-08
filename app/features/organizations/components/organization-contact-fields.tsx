import { useTranslation } from "react-i18next";

import { Field, TextInput } from "~/components/ui/field";

import { profileCompletionFieldIds } from "./profile-completion-field-ids";
import { SourceFields } from "./source-fields";

import type { OrganizationContactFieldsProps } from "./organization-contact-fields.types";

export function OrganizationContactFields({
  errors,
  showSubmissionContext,
  sourceFieldsetClassName,
  values,
}: OrganizationContactFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <Field label={t("Contact email")} hint={t("Optional")} error={errors.contactEmail}>
        <TextInput
          id={profileCompletionFieldIds.contact}
          name="contactEmail"
          type="email"
          defaultValue={values.contactEmail}
        />
      </Field>
      <Field label={t("Website")} hint={t("Optional")} error={errors.websiteUrl}>
        <TextInput
          name="websiteUrl"
          type="url"
          placeholder="https://"
          defaultValue={values.websiteUrl}
        />
      </Field>
      {showSubmissionContext ? (
        <>
          <Field
            label={t("Your relationship to this community or initiative")}
            hint={t("Optional")}
            error={errors.submitterRelationship}
          >
            <TextInput name="submitterRelationship" defaultValue={values.submitterRelationship} />
          </Field>
          {sourceFieldsetClassName ? (
            <fieldset className={sourceFieldsetClassName}>
              <legend>{t("Sources and supporting notes")}</legend>
              <SourceFields errors={errors} values={values} />
            </fieldset>
          ) : (
            <SourceFields errors={errors} values={values} />
          )}
        </>
      ) : null}
    </>
  );
}
