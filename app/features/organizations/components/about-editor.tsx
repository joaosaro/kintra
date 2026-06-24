import { useTranslation } from "react-i18next";

import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { categories } from "~/lib/organizations/fixtures";
import { organizationLegalForms } from "~/lib/organizations/types";

import { InlineEditSection } from "./inline-edit-section";
import { organizationLegalFormLabels, organizationTypeLabels } from "./organization-profile-data";
import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function AboutEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();
  const additionalCategories = organization.categories
    .filter((category) => category !== organization.primaryCategory)
    .join(", ");

  return (
    <InlineEditSection intent="edit:about" title={t("About")}>
      <Field label={t("Organization name")}>
        <TextInput name="name" defaultValue={organization.name} />
      </Field>
      <Field label={t("Short description")}>
        <TextArea name="shortDescription" rows={3} defaultValue={organization.shortDescription} />
      </Field>
      <Field label={t("Description")}>
        <TextArea name="description" rows={5} defaultValue={organization.description} />
      </Field>
      <Field label={t("Entrance criteria")} hint={t("Optional")}>
        <TextArea
          name="entranceCriteria"
          rows={3}
          defaultValue={organization.entranceCriteria ?? ""}
        />
      </Field>
      <div className={styles.inlineColumns}>
        <Field label={t("Legal form")}>
          <Select
            name="organizationLegalForm"
            defaultValue={organization.organizationLegalForm ?? ""}
          >
            <option value="">{t("Not specified")}</option>
            {organizationLegalForms.map((legalForm) => (
              <option key={legalForm} value={legalForm}>
                {t(organizationLegalFormLabels[legalForm])}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Entity type")}>
          <TextInput
            readOnly
            value={
              organization.organizationType
                ? t(organizationTypeLabels[organization.organizationType])
                : t("Regular organization")
            }
          />
        </Field>
      </div>
      <div className={styles.inlineColumns}>
        <Field label={t("Category")}>
          <Select name="categories" defaultValue={organization.primaryCategory}>
            {categories.map((category) => (
              <option key={category.key} value={category.key}>
                {t(category.label)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Additional categories")} hint={t("Optional")}>
          <TextInput name="categoriesAdditional" defaultValue={additionalCategories} />
        </Field>
      </div>
    </InlineEditSection>
  );
}
