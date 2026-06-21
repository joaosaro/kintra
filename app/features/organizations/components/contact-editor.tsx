import { useTranslation } from "react-i18next";

import { Field, TextInput } from "~/components/ui/field";

import { InlineEditSection } from "./inline-edit-section";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function ContactEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection buttonLabel={t("Edit contact")} intent="edit:contact" title={t("Contact")}>
      <Field label={t("Website")}>
        <TextInput name="websiteUrl" type="url" defaultValue={organization.websiteUrl} />
      </Field>
      <Field label={t("Email")} hint={t("Optional")}>
        <TextInput name="contactEmail" type="email" defaultValue={organization.email} />
      </Field>
    </InlineEditSection>
  );
}
