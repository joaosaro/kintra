import { useTranslation } from "react-i18next";

import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { categories } from "~/lib/organizations/fixtures";
import { organizationLegalForms, organizationTypes } from "~/lib/organizations/types";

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
      <Field label={t("Name (Portuguese)")}>
        <TextInput name="namePt" defaultValue={organization.namePt} lang="pt" />
      </Field>
      <Field label={t("Name (English)")}>
        <TextInput name="nameEn" defaultValue={organization.nameEn} lang="en" />
      </Field>
      <Field label={t("Description (Portuguese)")}>
        <TextArea
          name="descriptionPt"
          rows={5}
          defaultValue={organization.descriptionPt}
          lang="pt"
        />
      </Field>
      <Field label={t("Description (English)")}>
        <TextArea
          name="descriptionEn"
          rows={5}
          defaultValue={organization.descriptionEn}
          lang="en"
        />
      </Field>
      <Field label={t("Entrance criteria (Portuguese)")} hint={t("Optional")}>
        <TextArea
          name="entranceCriteriaPt"
          rows={3}
          defaultValue={organization.entranceCriteriaPt ?? ""}
          lang="pt"
        />
      </Field>
      <Field label={t("Entrance criteria (English)")} hint={t("Optional")}>
        <TextArea
          name="entranceCriteriaEn"
          rows={3}
          defaultValue={organization.entranceCriteriaEn ?? ""}
          lang="en"
        />
      </Field>
      <div className={styles.inlineColumns}>
        <Field label={t("Legal form")}>
          <Select
            name="organizationLegalForm"
            defaultValue={organization.organizationLegalForm ?? ""}
          >
            {organizationLegalForms.map((legalForm) => (
              <option key={legalForm} value={legalForm}>
                {t(organizationLegalFormLabels[legalForm])}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Entity type")}>
          <Select name="organizationType" defaultValue={organization.organizationType ?? ""}>
            <option value="">{t("Regular organization")}</option>
            {organizationTypes.map((organizationType) => (
              <option key={organizationType} value={organizationType}>
                {t(organizationTypeLabels[organizationType])}
              </option>
            ))}
          </Select>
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
