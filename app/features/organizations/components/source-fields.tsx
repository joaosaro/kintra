import { useTranslation } from "react-i18next";

import { Field, TextArea, TextInput } from "~/components/ui/field";

import type { SourceFieldsProps } from "./organization-contact-fields.types";

export function SourceFields({ errors, values }: SourceFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <Field label={t("Source URL")} error={errors.sourceUrl}>
        <TextInput
          name="sourceUrl"
          type="url"
          placeholder="https://"
          defaultValue={values.sourceUrl ?? ""}
        />
      </Field>
      <Field label={t("Supporting note")} error={errors.evidence}>
        <TextArea name="supportingNote" rows={4} defaultValue={values.supportingNote ?? ""} />
      </Field>
    </>
  );
}
